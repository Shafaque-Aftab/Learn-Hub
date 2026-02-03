const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Course = require('./models/Course');
const Module = require('./models/Module');
const Quiz = require('./models/Quiz');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});
    await Module.deleteMany({});
    await Quiz.deleteMany({});

    console.log('Cleared existing data');

    // Create admin user
    const admin = new User({
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    });
    await admin.save();
    console.log('Admin user created: admin@example.com / admin123');

    // Create test user
    const testUser = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'test123',
      role: 'user'
    });
    await testUser.save();
    console.log('Test user created: test@example.com / test123');

    // Create courses
    const courses = [
      { name: 'Java', description: 'Learn Java programming from basics to advanced', icon: '☕' },
      { name: 'JavaScript', description: 'Master modern JavaScript and web development', icon: '🟨' },
      { name: 'Python', description: 'Python programming for beginners and beyond', icon: '🐍' },
      { name: 'C', description: 'Foundation of programming with C language', icon: '🔵' },
      { name: 'C++', description: 'Object-oriented programming with C++', icon: '➕' },
      { name: 'C#', description: 'Build applications with C# and .NET', icon: '🎯' }
    ];

    const createdCourses = await Course.insertMany(courses);
    console.log('Courses created');

    // Create modules for JavaScript (as example)
    const jsCourse = createdCourses.find(c => c.name === 'JavaScript');
    
    const jsModules = [
      {
        courseId: jsCourse._id,
        title: 'Variables and Data Types',
        explanation: 'JavaScript has three ways to declare variables: var, let, and const. Use let for variables that change, and const for constants. JavaScript supports various data types including strings, numbers, booleans, objects, and arrays.',
        codeExample: `let name = "John";\nconst age = 25;\nlet isStudent = true;\nconsole.log(name, age, isStudent);`,
        order: 1
      },
      {
        courseId: jsCourse._id,
        title: 'Functions',
        explanation: 'Functions are reusable blocks of code. You can declare them using function keyword or arrow syntax. Functions can take parameters and return values.',
        codeExample: `function greet(name) {\n  return "Hello, " + name;\n}\n\nconst greetArrow = (name) => "Hello, " + name;\n\nconsole.log(greet("Alice"));`,
        order: 2
      },
      {
        courseId: jsCourse._id,
        title: 'Arrays',
        explanation: 'Arrays store multiple values in a single variable. JavaScript provides many methods to manipulate arrays like push, pop, map, filter, and reduce.',
        codeExample: `const fruits = ["apple", "banana", "orange"];\nfruits.push("mango");\nconsole.log(fruits);\n\nconst numbers = [1, 2, 3, 4];\nconst doubled = numbers.map(n => n * 2);`,
        order: 3
      },
      {
        courseId: jsCourse._id,
        title: 'Objects',
        explanation: 'Objects store data in key-value pairs. You can access properties using dot notation or bracket notation. Objects are fundamental to JavaScript programming.',
        codeExample: `const person = {\n  name: "John",\n  age: 30,\n  greet: function() {\n    console.log("Hi!");\n  }\n};\n\nconsole.log(person.name);`,
        order: 4
      },
      {
        courseId: jsCourse._id,
        title: 'Conditionals',
        explanation: 'Conditionals allow your code to make decisions. Use if, else if, and else statements to execute different code based on conditions.',
        codeExample: `const score = 85;\n\nif (score >= 90) {\n  console.log("A");\n} else if (score >= 80) {\n  console.log("B");\n} else {\n  console.log("C");\n}`,
        order: 5
      }
    ];

    const createdModules = await Module.insertMany(jsModules);
    console.log('JavaScript modules created');

    // Update course module count
    await Course.findByIdAndUpdate(jsCourse._id, { totalModules: jsModules.length });

    // Create quizzes for JavaScript modules
    const quizzes = [
      {
        moduleId: createdModules[0]._id,
        questions: [
          {
            question: 'Which keyword is used to declare a constant in JavaScript?',
            options: ['var', 'let', 'const', 'constant'],
            correctAnswer: 2
          },
          {
            question: 'What data type is "Hello World"?',
            options: ['number', 'string', 'boolean', 'object'],
            correctAnswer: 1
          },
          {
            question: 'Which of these is NOT a primitive data type?',
            options: ['string', 'number', 'array', 'boolean'],
            correctAnswer: 2
          }
        ]
      },
      {
        moduleId: createdModules[1]._id,
        questions: [
          {
            question: 'What symbol is used for arrow functions?',
            options: ['->', '=>', '-->', '>>'],
            correctAnswer: 1
          },
          {
            question: 'Which keyword is used to return a value from a function?',
            options: ['return', 'give', 'output', 'send'],
            correctAnswer: 0
          },
          {
            question: 'Can a function return multiple values directly?',
            options: ['Yes', 'No', 'Only with arrays', 'Only with objects'],
            correctAnswer: 1
          }
        ]
      },
      {
        moduleId: createdModules[2]._id,
        questions: [
          {
            question: 'Which method adds an element to the end of an array?',
            options: ['push()', 'pop()', 'shift()', 'unshift()'],
            correctAnswer: 0
          },
          {
            question: 'What does the map() method return?',
            options: ['Nothing', 'A new array', 'A number', 'A string'],
            correctAnswer: 1
          },
          {
            question: 'How do you access the first element of an array?',
            options: ['array[1]', 'array[0]', 'array.first()', 'array.get(0)'],
            correctAnswer: 1
          }
        ]
      },
      {
        moduleId: createdModules[3]._id,
        questions: [
          {
            question: 'How do you access a property named "age" in an object "person"?',
            options: ['person.age', 'person->age', 'person::age', 'person[age]'],
            correctAnswer: 0
          },
          {
            question: 'Can objects contain functions?',
            options: ['Yes', 'No', 'Only arrow functions', 'Only named functions'],
            correctAnswer: 0
          },
          {
            question: 'What is another way to write person.name?',
            options: ['person->name', 'person["name"]', 'person::name', 'person(name)'],
            correctAnswer: 1
          }
        ]
      },
      {
        moduleId: createdModules[4]._id,
        questions: [
          {
            question: 'Which operator is used for equality comparison?',
            options: ['=', '==', '===', 'equals'],
            correctAnswer: 2
          },
          {
            question: 'What does "else if" do?',
            options: ['Ends the condition', 'Checks another condition', 'Loops the code', 'Breaks the code'],
            correctAnswer: 1
          },
          {
            question: 'What is the result of (5 > 3)?',
            options: ['true', 'false', '5', '3'],
            correctAnswer: 0
          }
        ]
      }
    ];

    await Quiz.insertMany(quizzes);
    console.log('Quizzes created for JavaScript modules');

    console.log('\n✅ Seed data created successfully!');
    console.log('\nLogin credentials:');
    console.log('Admin: admin@example.com / admin123');
    console.log('User: test@example.com / test123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
