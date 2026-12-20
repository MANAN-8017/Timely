// routes/unifiedTimetableApi.js - Consolidated Timetable API
const express = require('express');
const router = express.Router();

// Import database and auth middleware
let getDatabase, authenticateToken, requireAdmin;

try {
  const { getDatabase: getDB, parseJSON, stringifyJSON } = require('../config/database');
  getDatabase = getDB;
  
  const authMiddleware = require('./auth');
  authenticateToken = authMiddleware.authenticateToken;
  requireAdmin = authMiddleware.requireAdmin;
} catch (error) {
  console.warn('Dependencies not found, using fallback');
  
  // Fallback implementations
  getDatabase = () => {
    throw new Error('Database not configured');
  };
  
  authenticateToken = (req, res, next) => {
    req.user = { userId: 1, role: 'admin' };
    next();
  };
  
  requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    next();
  };
}

// Genetic Algorithm Implementation
class TimetableGeneticAlgorithm {
  constructor(courses, labs, teachers, constraints = {}) {
    this.courses = courses;
    this.labs = labs;
    this.teachers = teachers;
    this.constraints = {
      maxTeacherHoursPerDay: 6,
      maxTeacherHoursPerWeek: 20,
      populationSize: 50,
      generations: 200,
      mutationRate: 0.1,
      crossoverRate: 0.8,
      ...constraints
    };
    
    this.days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    this.periods = [1, 2, 3, 4, 5, 6, 7];
    this.timeSlots = this.days.length * this.periods.length;
  }

  // Create random chromosome
  createRandomChromosome() {
    const chromosome = {
      genes: [],
      fitness: 0,
      violations: []
    };

    // Create genes for each course
    this.courses.forEach((course, courseIndex) => {
      const lecturesNeeded = course.lecturesPerWeek || course.duration || 1;
      
      for (let i = 0; i < lecturesNeeded; i++) {
        chromosome.genes.push({
          type: 'course',
          courseIndex,
          day: Math.floor(Math.random() * this.days.length),
          period: Math.floor(Math.random() * this.periods.length),
          course: course.name,
          teacher: course.teacher,
          section: course.section,
          semester: course.semester
        });
      }
    });

    // Create genes for each lab
    this.labs.forEach((lab, labIndex) => {
      chromosome.genes.push({
        type: 'lab',
        labIndex,
        day: Math.floor(Math.random() * this.days.length),
        period: Math.floor(Math.random() * this.periods.length),
        course: lab.name,
        teacher: lab.teacher1,
        teacher2: lab.teacher2,
        batch1: lab.batch1,
        batch2: lab.batch2,
        section: lab.section,
        semester: lab.semester
      });
    });

    return chromosome;
  }

  // Calculate fitness score
  calculateFitness(chromosome) {
    let fitness = 1000;
    const violations = [];
    const teacherSchedule = {};
    const roomSchedule = {};

    // Reset violations
    chromosome.violations = [];

    // Check for conflicts
    chromosome.genes.forEach((gene, index) => {
      const timeKey = `${gene.day}-${gene.period}`;
      const sectionKey = `${gene.semester}-${gene.section}`;
      
      // Initialize tracking objects
      if (!teacherSchedule[timeKey]) teacherSchedule[timeKey] = [];
      if (!roomSchedule[timeKey]) roomSchedule[timeKey] = [];

      // Check teacher conflicts
      if (teacherSchedule[timeKey].includes(gene.teacher)) {
        fitness -= 50;
        violations.push(`Teacher ${gene.teacher} conflict on ${this.days[gene.day]} period ${gene.period + 1}`);
      } else {
        teacherSchedule[timeKey].push(gene.teacher);
      }

      // Check room conflicts for same section
      const roomKey = `${sectionKey}-${timeKey}`;
      if (roomSchedule[roomKey]) {
        fitness -= 30;
        violations.push(`Room conflict for ${sectionKey} on ${this.days[gene.day]} period ${gene.period + 1}`);
      } else {
        roomSchedule[roomKey] = true;
      }
    });

    // Check teacher workload constraints
    const teacherHours = {};
    const teacherDailyHours = {};

    chromosome.genes.forEach(gene => {
      const teacher = gene.teacher;
      const dayKey = `${teacher}-${gene.day}`;
      
      teacherHours[teacher] = (teacherHours[teacher] || 0) + 1;
      teacherDailyHours[dayKey] = (teacherDailyHours[dayKey] || 0) + 1;
    });

    // Check weekly hour limits
    Object.entries(teacherHours).forEach(([teacher, hours]) => {
      if (hours > this.constraints.maxTeacherHoursPerWeek) {
        fitness -= (hours - this.constraints.maxTeacherHoursPerWeek) * 20;
        violations.push(`${teacher} exceeds weekly hours: ${hours}/${this.constraints.maxTeacherHoursPerWeek}`);
      }
    });

    // Check daily hour limits
    Object.entries(teacherDailyHours).forEach(([dayKey, hours]) => {
      if (hours > this.constraints.maxTeacherHoursPerDay) {
        const [teacher, day] = dayKey.split('-');
        fitness -= (hours - this.constraints.maxTeacherHoursPerDay) * 15;
        violations.push(`${teacher} exceeds daily hours on ${this.days[day]}: ${hours}/${this.constraints.maxTeacherHoursPerDay}`);
      }
    });

    chromosome.fitness = Math.max(0, fitness);
    chromosome.violations = violations;
    
    return chromosome.fitness;
  }

  // Crossover operation
  crossover(parent1, parent2) {
    const child1 = { genes: [], fitness: 0, violations: [] };
    const child2 = { genes: [], fitness: 0, violations: [] };
    
    const crossoverPoint = Math.floor(Math.random() * parent1.genes.length);
    
    child1.genes = [
      ...parent1.genes.slice(0, crossoverPoint),
      ...parent2.genes.slice(crossoverPoint)
    ];
    
    child2.genes = [
      ...parent2.genes.slice(0, crossoverPoint),
      ...parent1.genes.slice(crossoverPoint)
    ];
    
    return [child1, child2];
  }

  // Mutation operation
  mutate(chromosome) {
    if (Math.random() < this.constraints.mutationRate) {
      const geneIndex = Math.floor(Math.random() * chromosome.genes.length);
      const gene = chromosome.genes[geneIndex];
      
      // Randomly change day or period
      if (Math.random() < 0.5) {
        gene.day = Math.floor(Math.random() * this.days.length);
      } else {
        gene.period = Math.floor(Math.random() * this.periods.length);
      }
    }
    
    return chromosome;
  }

  // Tournament selection
  tournamentSelection(population, tournamentSize = 3) {
    const tournament = [];
    
    for (let i = 0; i < tournamentSize; i++) {
      const randomIndex = Math.floor(Math.random() * population.length);
      tournament.push(population[randomIndex]);
    }
    
    return tournament.reduce((best, current) => 
      current.fitness > best.fitness ? current : best
    );
  }

  // Main genetic algorithm
  async evolve() {
    console.log('Starting genetic algorithm evolution...');
    
    // Initialize population
    let population = [];
    for (let i = 0; i < this.constraints.populationSize; i++) {
      const chromosome = this.createRandomChromosome();
      this.calculateFitness(chromosome);
      population.push(chromosome);
    }

    let bestSolution = population.reduce((best, current) => 
      current.fitness > best.fitness ? current : best
    );

    console.log(`Initial best fitness: ${bestSolution.fitness}`);

    // Evolution loop
    for (let generation = 0; generation < this.constraints.generations; generation++) {
      const newPopulation = [];
      
      // Elitism - keep best solutions
      const eliteCount = Math.floor(this.constraints.populationSize * 0.1);
      const elite = population
        .sort((a, b) => b.fitness - a.fitness)
        .slice(0, eliteCount);
      
      newPopulation.push(...elite);

      // Generate rest of population
      while (newPopulation.length < this.constraints.populationSize) {
        const parent1 = this.tournamentSelection(population);
        const parent2 = this.tournamentSelection(population);
        
        let children;
        if (Math.random() < this.constraints.crossoverRate) {
          children = this.crossover(parent1, parent2);
        } else {
          children = [{ ...parent1 }, { ...parent2 }];
        }
        
        children.forEach(child => {
          this.mutate(child);
          this.calculateFitness(child);
          newPopulation.push(child);
        });
      }

      population = newPopulation.slice(0, this.constraints.populationSize);
      
      const currentBest = population.reduce((best, current) => 
        current.fitness > best.fitness ? current : best
      );
      
      if (currentBest.fitness > bestSolution.fitness) {
        bestSolution = currentBest;
      }

      // Log progress every 50 generations
      if (generation % 50 === 0) {
        console.log(`Generation ${generation}: Best fitness = ${bestSolution.fitness}, Violations = ${bestSolution.violations.length}`);
      }

      // Early termination if perfect solution found
      if (bestSolution.fitness >= 1000 && bestSolution.violations.length === 0) {
        console.log(`Perfect solution found at generation ${generation}`);
        break;
      }
    }

    console.log(`Evolution completed. Final fitness: ${bestSolution.fitness}`);
    return bestSolution;
  }

  // Convert chromosome to timetable format
  chromosomeToTimetable(chromosome) {
    const timetable = {};
    
    chromosome.genes.forEach(gene => {
      const semesterKey = `semester_${gene.semester}`;
      const sectionKey = `section_${gene.section}`;
      const day = this.days[gene.day];
      
      if (!timetable[semesterKey]) {
        timetable[semesterKey] = {};
      }
      
      if (!timetable[semesterKey][sectionKey]) {
        timetable[semesterKey][sectionKey] = {};
      }
      
      if (!timetable[semesterKey][sectionKey][day]) {
        timetable[semesterKey][sectionKey][day] = new Array(this.periods.length).fill({ type: 'free' });
      }
      
      timetable[semesterKey][sectionKey][day][gene.period] = {
        type: gene.type,
        course: gene.course,
        teacher: gene.teacher,
        teacher2: gene.teacher2,
        batch1: gene.batch1,
        batch2: gene.batch2
      };
    });
    
    return timetable;
  }

  // Get teacher workload statistics
  getTeacherWorkloadStats(chromosome) {
    const workload = {};
    
    chromosome.genes.forEach(gene => {
      workload[gene.teacher] = (workload[gene.teacher] || 0) + 1;
      if (gene.teacher2) {
        workload[gene.teacher2] = (workload[gene.teacher2] || 0) + 1;
      }
    });
    
    return workload;
  }
}

// Database-driven Timetable Generator
class DatabaseTimetableGenerator {
  constructor() {
    this.timeSlots = [
      '9:00-10:00',
      '10:00-11:00', 
      '11:00-12:00',
      '12:00-13:00', // Lunch
      '13:00-14:00',
      '14:00-15:00',
      '15:00-16:00'
    ];
    this.days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    this.lunchBreak = '12:00-13:00';
  }

  async generateFromDatabase(params) {
    const db = getDatabase();
    const {
      branch,
      semester,
      division,
      validFrom,
      validTo,
      totalLecturesPerDay = 6,
      totalLecturesPerWeek = 30
    } = params;

    try {
      // Get subjects, faculty, classrooms, and labs from database
      const [subjects] = await db.query(
        'SELECT * FROM subjects WHERE branch = ? AND semester = ?',
        [branch, semester]
      );
      
      const [faculty] = await db.query('SELECT * FROM faculty');
      const [classrooms] = await db.query('SELECT * FROM classrooms WHERE is_available = TRUE');
      const [labs] = await db.query('SELECT * FROM labs WHERE is_available = TRUE');

      // Create timetable record
      const [timetableResult] = await db.query(
        'INSERT INTO timetables (branch, semester, division, valid_from, valid_to, total_lectures_per_day, total_lectures_per_week, generated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [branch, semester, division, validFrom, validTo, totalLecturesPerDay, totalLecturesPerWeek, 'system']
      );

      const timetableId = timetableResult.insertId;

      // Initialize tracking
      const facultySchedule = new Map();
      const roomSchedule = new Map();
      
      this.days.forEach(day => {
        this.timeSlots.forEach(slot => {
          if (slot !== this.lunchBreak) {
            facultySchedule.set(`${day}-${slot}`, new Set());
            roomSchedule.set(`${day}-${slot}`, new Set());
          }
        });
      });

      const scheduleEntries = [];

      // Generate schedule for each subject
      for (const subject of subjects) {
        const lecturesNeeded = subject.lectures_per_week;
        let lecturesScheduled = 0;

        // Get available faculty for this subject
        const subjectFaculty = faculty.filter(fac => {
          const facultySubjects = JSON.parse(fac.subjects || '[]');
          return facultySubjects.some(sub => 
            sub.toLowerCase().includes(subject.name.toLowerCase())
          );
        });

        for (const day of this.days) {
          if (lecturesScheduled >= lecturesNeeded) break;

          for (const slot of this.timeSlots) {
            if (slot === this.lunchBreak || lecturesScheduled >= lecturesNeeded) continue;

            const slotKey = `${day}-${slot}`;
            
            // Find available faculty
            const availableFaculty = subjectFaculty.find(fac => 
              !facultySchedule.get(slotKey).has(fac.id)
            );

            if (!availableFaculty) continue;

            // Find available room
            let availableRoom;
            let isLabSession = false;

            if (subject.is_lab) {
              availableRoom = labs.find(lab => 
                !roomSchedule.get(slotKey).has(lab.id)
              );
              isLabSession = true;
            } else {
              availableRoom = classrooms.find(room => 
                !roomSchedule.get(slotKey).has(room.id)
              );
            }

            if (!availableRoom) continue;

            // Create schedule entry
            const entry = [
              timetableId,
              day,
              slot,
              subject.name,
              availableFaculty.id,
              isLabSession ? null : availableRoom.id,
              isLabSession ? availableRoom.id : null,
              isLabSession
            ];

            scheduleEntries.push(entry);

            // Update tracking
            facultySchedule.get(slotKey).add(availableFaculty.id);
            roomSchedule.get(slotKey).add(availableRoom.id);
            
            lecturesScheduled++;
          }
        }
      }

      // Insert schedule entries
      if (scheduleEntries.length > 0) {
        const placeholders = scheduleEntries.map(() => '(?, ?, ?, ?, ?, ?, ?, ?)').join(', ');
        const flatValues = scheduleEntries.flat();
        
        await db.query(
          `INSERT INTO schedules (timetable_id, day, time_slot, subject, faculty_id, classroom_id, lab_id, is_lab) VALUES ${placeholders}`,
          flatValues
        );
      }

      // Return generated timetable
      const [timetableData] = await db.query(
        'SELECT * FROM timetables WHERE id = ?',
        [timetableId]
      );

      const [scheduleData] = await db.query(`
        SELECT s.*, 
               f.name as faculty_name,
               c.name as classroom_name,
               l.name as lab_name
        FROM schedules s
        LEFT JOIN faculty f ON s.faculty_id = f.id
        LEFT JOIN classrooms c ON s.classroom_id = c.id
        LEFT JOIN labs l ON s.lab_id = l.id
        WHERE s.timetable_id = ?
        ORDER BY s.day, s.time_slot
      `, [timetableId]);

      return {
        success: true,
        timetable: {
          ...timetableData[0],
          schedule: scheduleData
        }
      };

    } catch (error) {
      throw new Error(`Database timetable generation failed: ${error.message}`);
    }
  }
}

// API Routes

// Generate timetable using genetic algorithm
router.post('/generate-genetic', authenticateToken, async (req, res) => {
  try {
    const { courses, labs, teachers, constraints } = req.body;
    
    if (!courses || !Array.isArray(courses) || courses.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Courses array is required and must not be empty'
      });
    }

    console.log(`Starting genetic algorithm for ${courses.length} courses and ${labs?.length || 0} labs`);
    
    const generator = new TimetableGeneticAlgorithm(courses, labs || [], teachers || [], constraints);
    
    const startTime = Date.now();
    const bestSolution = await generator.evolve();
    const endTime = Date.now();
    
    const timetable = generator.chromosomeToTimetable(bestSolution);
    const workloadStats = generator.getTeacherWorkloadStats(bestSolution);
    
    const statistics = {
      generationTime: endTime - startTime,
      fitness: bestSolution.fitness,
      totalViolations: bestSolution.violations.length,
      violations: bestSolution.violations,
      teacherWorkload: workloadStats,
      utilizationRate: calculateUtilizationRate(timetable)
    };

    console.log(`Genetic algorithm completed in ${statistics.generationTime}ms with fitness ${statistics.fitness}`);

    res.json({
      success: true,
      method: 'genetic_algorithm',
      data: {
        timetable,
        statistics
      }
    });

  } catch (error) {
    console.error('Genetic algorithm error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Generate timetable using database-driven approach
router.post('/generate-database', authenticateToken, async (req, res) => {
  try {
    const generator = new DatabaseTimetableGenerator();
    const result = await generator.generateFromDatabase(req.body);
    
    res.json({
      success: true,
      method: 'database_driven',
      data: result.timetable
    });

  } catch (error) {
    console.error('Database generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Hybrid generation - try database first, fallback to genetic algorithm
router.post('/generate', authenticateToken, async (req, res) => {
  try {
    const { courses, labs, teachers, constraints, ...config } = req.body;
    
    // First try database-driven approach if we have proper config
    if (config.branch && config.semester && config.division) {
      try {
        const dbGenerator = new DatabaseTimetableGenerator();
        const dbResult = await dbGenerator.generateFromDatabase(config);
        
        return res.json({
          success: true,
          method: 'database_driven',
          data: dbResult.timetable
        });
      } catch (dbError) {
        console.warn('Database generation failed, falling back to genetic algorithm:', dbError.message);
      }
    }

    // Fallback to genetic algorithm
    if (!courses || courses.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No courses provided for genetic algorithm generation'
      });
    }

    const gaGenerator = new TimetableGeneticAlgorithm(courses, labs || [], teachers || [], constraints);
    
    const startTime = Date.now();
    const bestSolution = await gaGenerator.evolve();
    const endTime = Date.now();
    
    const timetable = gaGenerator.chromosomeToTimetable(bestSolution);
    const workloadStats = gaGenerator.getTeacherWorkloadStats(bestSolution);
    
    const statistics = {
      generationTime: endTime - startTime,
      fitness: bestSolution.fitness,
      totalViolations: bestSolution.violations.length,
      violations: bestSolution.violations,
      teacherWorkload: workloadStats,
      utilizationRate: calculateUtilizationRate(timetable)
    };

    res.json({
      success: true,
      method: 'genetic_algorithm_fallback',
      data: {
        timetable,
        statistics
      }
    });

  } catch (error) {
    console.error('Hybrid generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Save generated timetable to database
router.post('/save', authenticateToken, async (req, res) => {
  try {
    const { timetable, config, statistics } = req.body;
    const db = getDatabase();
    
    // Save timetable metadata
    const [result] = await db.query(
      `INSERT INTO generated_timetables 
       (branch, semester, division, timetable_data, statistics, generated_by, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [
        config.branch,
        config.semester, 
        config.division,
        JSON.stringify(timetable),
        JSON.stringify(statistics),
        req.user.userId
      ]
    );

    res.json({
      success: true,
      message: 'Timetable saved successfully',
      timetableId: result.insertId
    });

  } catch (error) {
    console.error('Save timetable error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get all generated timetables
router.get('/generated', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    const { branch, semester, division } = req.query;
    
    let query = 'SELECT * FROM generated_timetables WHERE 1=1';
    const params = [];
    
    if (branch) {
      query += ' AND branch = ?';
      params.push(branch);
    }
    
    if (semester) {
      query += ' AND semester = ?';
      params.push(semester);
    }
    
    if (division) {
      query += ' AND division = ?';
      params.push(division);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const [results] = await db.query(query, params);
    
    const timetables = results.map(row => ({
      ...row,
      timetable_data: JSON.parse(row.timetable_data),
      statistics: JSON.parse(row.statistics || '{}')
    }));
    
    res.json({
      success: true,
      timetables
    });

  } catch (error) {
    console.error('Get generated timetables error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Delete generated timetable
router.delete('/generated/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const db = getDatabase();
    const [result] = await db.query(
      'DELETE FROM generated_timetables WHERE id = ?',
      [req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Timetable not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Timetable deleted successfully'
    });

  } catch (error) {
    console.error('Delete timetable error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Export timetable as CSV
router.get('/export/:id', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    const [results] = await db.query(
      'SELECT * FROM generated_timetables WHERE id = ?',
      [req.params.id]
    );
    
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Timetable not found'
      });
    }
    
    const timetableRecord = results[0];
    const timetableData = JSON.parse(timetableRecord.timetable_data);
    
    // Generate CSV content
    let csvContent = 'Day,Time Slot,Subject,Teacher,Section,Type\n';
    
    Object.entries(timetableData).forEach(([semester, sections]) => {
      Object.entries(sections).forEach(([section, schedule]) => {
        Object.entries(schedule).forEach(([day, periods]) => {
          periods.forEach((period, index) => {
            if (period.type !== 'free') {
              csvContent += `${day},Period ${index + 1},${period.course},${period.teacher},${section},${period.type}\n`;
            }
          });
        });
      });
    });
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 
      `attachment; filename=timetable-${timetableRecord.branch}-${timetableRecord.semester}-${timetableRecord.division}.csv`
    );
    res.send(csvContent);

  } catch (error) {
    console.error('Export timetable error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Validate timetable constraints
router.post('/validate', authenticateToken, async (req, res) => {
  try {
    const { timetable } = req.body;
    
    if (!timetable) {
      return res.status(400).json({
        success: false,
        error: 'Timetable data is required'
      });
    }

    const validation = validateTimetableConstraints(timetable);
    
    res.json({
      success: true,
      validation
    });

  } catch (error) {
    console.error('Validate timetable error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get faculty data
router.get('/faculty', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    const [faculty] = await db.query(
      'SELECT *, subjects as subjects_json FROM faculty ORDER BY name ASC'
    );
    
    const facultyWithSubjects = faculty.map(fac => ({
      ...fac,
      subjects: JSON.parse(fac.subjects_json || '[]')
    }));
    
    res.json({
      success: true,
      faculty: facultyWithSubjects
    });

  } catch (error) {
    console.error('Get faculty error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Add faculty
router.post('/faculty', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const db = getDatabase();
    const { name, email, department, subjects, maxHoursPerWeek } = req.body;
    
    const [result] = await db.query(
      'INSERT INTO faculty (name, email, department, subjects, max_hours_per_week) VALUES (?, ?, ?, ?, ?)',
      [name, email, department, JSON.stringify(subjects), maxHoursPerWeek || 20]
    );
    
    const [newFaculty] = await db.query(
      'SELECT * FROM faculty WHERE id = ?',
      [result.insertId]
    );
    
    res.status(201).json({
      success: true,
      faculty: {
        ...newFaculty[0],
        subjects: JSON.parse(newFaculty[0].subjects || '[]')
      }
    });

  } catch (error) {
    console.error('Add faculty error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get subjects
router.get('/subjects', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    const { branch, semester } = req.query;
    
    let query = 'SELECT * FROM subjects WHERE 1=1';
    const params = [];
    
    if (branch) {
      query += ' AND branch = ?';
      params.push(branch);
    }
    
    if (semester) {
      query += ' AND semester = ?';
      params.push(parseInt(semester));
    }
    
    query += ' ORDER BY name ASC';
    
    const [subjects] = await db.query(query, params);
    
    res.json({
      success: true,
      subjects
    });

  } catch (error) {
    console.error('Get subjects error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get classrooms
router.get('/classrooms', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    const [classrooms] = await db.query(
      'SELECT * FROM classrooms ORDER BY name ASC'
    );
    
    res.json({
      success: true,
      classrooms
    });

  } catch (error) {
    console.error('Get classrooms error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get labs
router.get('/labs', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    const [labs] = await db.query(
      'SELECT * FROM labs ORDER BY name ASC'
    );
    
    res.json({
      success: true,
      labs
    });

  } catch (error) {
    console.error('Get labs error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get timetable statistics
router.get('/statistics', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    
    // Get various statistics
    const [facultyCount] = await db.query('SELECT COUNT(*) as count FROM faculty');
    const [subjectsCount] = await db.query('SELECT COUNT(*) as count FROM subjects');
    const [classroomsCount] = await db.query('SELECT COUNT(*) as count FROM classrooms');
    const [labsCount] = await db.query('SELECT COUNT(*) as count FROM labs');
    const [generatedCount] = await db.query('SELECT COUNT(*) as count FROM generated_timetables');
    
    // Get branch-wise statistics
    const [branchStats] = await db.query(`
      SELECT branch, COUNT(*) as count 
      FROM generated_timetables 
      GROUP BY branch 
      ORDER BY count DESC
    `);
    
    // Get recent activity
    const [recentActivity] = await db.query(`
      SELECT branch, semester, division, created_at
      FROM generated_timetables 
      ORDER BY created_at DESC 
      LIMIT 10
    `);

    res.json({
      success: true,
      statistics: {
        totalFaculty: facultyCount[0].count,
        totalSubjects: subjectsCount[0].count,
        totalClassrooms: classroomsCount[0].count,
        totalLabs: labsCount[0].count,
        generatedTimetables: generatedCount[0].count,
        branchDistribution: branchStats,
        recentActivity
      }
    });

  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Helper functions

function calculateUtilizationRate(timetable) {
  let totalSlots = 0;
  let occupiedSlots = 0;

  for (const semester in timetable) {
    for (const section in timetable[semester]) {
      for (const day in timetable[semester][section]) {
        const periods = timetable[semester][section][day];
        totalSlots += periods.length;
        occupiedSlots += periods.filter(p => p.type !== 'free').length;
      }
    }
  }

  return totalSlots > 0 ? parseFloat((occupiedSlots / totalSlots * 100).toFixed(2)) : 0;
}

function validateTimetableConstraints(timetable) {
  const violations = [];
  const teacherSchedule = {};
  let conflictCount = 0;

  // Check for teacher conflicts
  for (const semester in timetable) {
    for (const section in timetable[semester]) {
      for (const day in timetable[semester][section]) {
        const periods = timetable[semester][section][day];
        
        periods.forEach((period, index) => {
          if (period.type !== 'free' && period.teacher) {
            const timeKey = `${day}_${index}`;
            
            if (!teacherSchedule[timeKey]) {
              teacherSchedule[timeKey] = [];
            }
            
            const existing = teacherSchedule[timeKey].find(t => t === period.teacher);
            if (existing) {
              violations.push({
                type: 'teacher_conflict',
                message: `Teacher ${period.teacher} has conflict on ${day} period ${index + 1}`,
                location: { semester, section, day, period: index + 1 }
              });
              conflictCount++;
            } else {
              teacherSchedule[timeKey].push(period.teacher);
            }
          }
        });
      }
    }
  }

  return {
    isValid: violations.length === 0,
    conflictCount,
    violations,
    summary: {
      totalViolations: violations.length,
      teacherConflicts: violations.filter(v => v.type === 'teacher_conflict').length
    }
  };
}

module.exports = router;