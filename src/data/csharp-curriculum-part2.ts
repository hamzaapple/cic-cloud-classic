// import type { CSharpLesson, CSharpQuizItem } from "./csharp-curriculum-part1";
//
// export const CSHARP_LESSONS_PART2: CSharpLesson[] = [
//   // ==================== TRACK 3: OOP (CORE OF CS 210) ====================
//   {
//     id: "oop-intro",
//     trackId: "oop",
//     titleAr: "ما هي البرمجة الشيئية (OOP)؟",
//     titleEn: "C# What is OOP?",
//     summary: "مدخل منهج CS 210: الفرق بين البرمجة الإجرائية والشيئية، الكلاس والكائن، وأركان الـ OOP الأربعة.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_oop.php",
//     sections: [
//       {
//         heading: "البرمجة الإجرائية مقابل البرمجة الشيئية",
//         body: "البرمجة الإجرائية (Procedural) تكتب دوال منفصلة تتعامل مع البيانات، أما البرمجة الشيئية (Object-Oriented Programming - OOP) فتُنشئ كائنات (Objects) تجمع البيانات (Fields/Properties) والسلوك (Methods) معاً في كيان واحد.",
//         table: {
//           headers: ["الركن (Pillar)", "المعنى باختصار", "كيف يُطبق في C#"],
//           rows: [
//             ["Encapsulation (التغليف)", "إخفاء التفاصيل الداخلية وحماية البيانات", "private fields + public Properties (get/set)"],
//             ["Inheritance (الوراثة)", "إعادة استخدام خصائص ودوال كلاس أب في كلاس ابن", "class Dog : Animal"],
//             ["Polymorphism (تعدد الأشكال)", "نفس اسم الدالة لكن بسلوك مختلف لكل كائن", "virtual / override و Method Overloading"],
//             ["Abstraction (التجريد)", "إظهار الأساسيات فقط وإخفاء تفاصيل التنفيذ المعقدة", "abstract class و interface"],
//           ],
//         },
//         tip: "التشبيه البرمجي الشهير: الـ Class هو القالب (مثل: Fruit أو Car)، والـ Object هو النسخة الحقيقية من القالب (مثل: Apple, Banana أو BMW, Volvo).",
//       },
//     ],
//     playground: {
//       title: "مثال سريع: كلاس Student وكائنات منه",
//       code: `using System;
//
// class Student
// {
//   public string Name;
//   public double GPA;
//
//   public void Introduce()
//   {
//     Console.WriteLine($"Hi, I'm {Name} (GPA: {GPA})");
//   }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Student s1 = new Student();
//     s1.Name = "Ali";
//     s1.GPA = 3.85;
//     s1.Introduce();
//   }
// }`,
//       expectedOutput: "Hi, I'm Ali (GPA: 3.85)",
//     },
//     exercise: {
//       question: "ما هي أركان البرمجة الشيئية (OOP) الأربعة؟",
//       options: [
//         "Loops, Arrays, Strings, Switch",
//         "Encapsulation, Inheritance, Polymorphism, Abstraction",
//         "Public, Private, Protected, Internal",
//         "Stack, Queue, List, Dictionary",
//       ],
//       correctIndex: 1,
//       explanation: "أركان الـ OOP الأربعة هي: التغليف (Encapsulation)، الوراثة (Inheritance)، تعدد الأشكال (Polymorphism)، والتجريد (Abstraction).",
//     },
//   },
//   {
//     id: "classes-objects",
//     trackId: "oop",
//     titleAr: "الكلاسات والكائنات (Classes & Objects)",
//     titleEn: "C# Classes & Multiple Objects",
//     summary: "إنشاء كلاس، بناء عدة كائنات مستقلة منه باستخدام new، وتعديل خصائص كل كائن بشكل مستقل.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_classes.php",
//     sections: [
//       {
//         heading: "إنشاء عدة كائنات (Multiple Objects) من نفس الكلاس",
//         body: "يمكنك إنشاء أي عدد من الكائنات (Instances) من نفس الكلاس باستخدام الكلمة المفتاحية new. كل كائن يحتفظ بنسخته المستقلة من القيم في الذاكرة (Heap).",
//         bullets: [
//           "إنشاء كائن: Car myObj = new Car();",
//           "الوصول لحقل أو دالة داخل الكائن عبر النقطة (.): myObj.color",
//           "تغيير قيمة خاصية في car1 لا يؤثر نهائياً على car2",
//         ],
//       },
//     ],
//     playground: {
//       title: "إنشاء سيارتين مستقلتين من نفس الكلاس Car",
//       code: `using System;
//
// class Car
// {
//   public string model;
//   public string color;
//   public int year;
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Car ford = new Car();
//     ford.model = "Mustang";
//     ford.color = "Red";
//     ford.year = 2024;
//
//     Car bmw = new Car();
//     bmw.model = "M4";
//     bmw.color = "Blue";
//     bmw.year = 2026;
//
//     Console.WriteLine($"{ford.model} ({ford.color}, {ford.year})");
//     Console.WriteLine($"{bmw.model} ({bmw.color}, {bmw.year})");
//   }
// }`,
//       expectedOutput: "Mustang (Red, 2024)\nM4 (Blue, 2026)",
//     },
//     exercise: {
//       question: "أي كلمة مفتاحية تُستخدم لإنشاء كائن جديد (Object) من كلاس في C#؟",
//       options: ["create", "new", "make", "object"],
//       correctIndex: 1,
//       explanation: "نستخدم الكلمة المفتاحية new لحجز الكائن في الذاكرة واستدعاء الـ Constructor الخاص به.",
//     },
//   },
//   {
//     id: "class-members",
//     trackId: "oop",
//     titleAr: "أعضاء الكلاس (Fields & Methods)",
//     titleEn: "C# Class Members",
//     summary: "تنظيم الحقول (Fields) والدوال (Methods) داخل الكلاس والفرق بين static و instance members.",
//     readTimeMin: 3,
//     w3RefSlug: "cs_class_members.php",
//     sections: [
//       {
//         heading: "الحقول والدوال داخل الكلاس",
//         body: "المتغيرات المعرفة مباشرة داخل الكلاس تُسمى حقولاً (Fields)، والدوال داخله تُسمى Methods، وكلاهما يُسمى أعضاء الكلاس (Class Members).",
//         tip: "إذا كانت الدالة غير static (Instance Method) فيجب استدعاؤها عبر كائن: myCar.FullThrottle()؛ أما الدالة static فتُستدعى باسم الكلاس مباشرة.",
//       },
//     ],
//     playground: {
//       title: "كلاس يحتوي حقولاً ودالة سلوك (Method)",
//       code: `using System;
//
// class Car
// {
//   public string brand = "Tesla";
//   public int maxSpeed = 250;
//
//   public void FullThrottle()
//   {
//     Console.WriteLine($"{brand} is going as fast as it can ({maxSpeed} km/h)!");
//   }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Car myCar = new Car();
//     myCar.FullThrottle();
//   }
// }`,
//       expectedOutput: "Tesla is going as fast as it can (250 km/h)!",
//     },
//     exercise: {
//       question: "ماذا تُسمى المتغيرات المُعرَّفة مباشرة داخل الكلاس؟",
//       options: ["Local variables", "Fields (أو Attributes)", "Namespaces", "Arguments"],
//       correctIndex: 1,
//       explanation: "المتغيرات المعرّفة داخل جسم الكلاس تُسمى Fields أو Attributes وتمثل حالة الكائن.",
//     },
//   },
//   {
//     id: "constructors-this",
//     trackId: "oop",
//     titleAr: "المُنشئات وكلمة this (Constructors & this)",
//     titleEn: "C# Constructors & this Keyword",
//     summary: "تهيئة الكائنات فور إنشائها باستخدام Constructors، تعدد المُنشئات Overloading، واستخدام this للتمييز بين الحقل والمعامل.",
//     readTimeMin: 5,
//     w3RefSlug: "cs_constructors.php",
//     sections: [
//       {
//         heading: "قواعد الـ Constructor في C#",
//         body: "الـ Constructor هو دالة خاصة تُنفذ تلقائياً لحظة إنشاء الكائن بـ new لتعيين القيم الأولية لحقوله.",
//         bullets: [
//           "اسم الـ Constructor يجب أن يطابق اسم الكلاس تماماً",
//           "ليس له Return Type (ولا حتى void!)",
//           "إذا لم تكتب أي Constructor، يُنشئ C# واحداً افتراضياً فارغاً تلقائياً (Default Constructor)",
//           "الكلمة المفتاحية this تشير إلى الكائن الحالي، وتُستخدم لحل تعارض الأسماء مثل this.model = model;",
//         ],
//         tip: "سؤال امتحان مشهور: إذا كتبت Parameterized Constructor واحد فقط ولم تكتب Default Constructor، فلن يُنشئ المترجم Default Constructor تلقائياً وسيصبح new Car() بدون معاملات خطأ ترجمة!",
//       },
//     ],
//     playground: {
//       title: "استخدام Constructor وكلمة this لتهيئة الكائنات",
//       code: `using System;
//
// class Course
// {
//   public string title;
//   public string code;
//   public int credits;
//
//   public Course(string title, string code, int credits)
//   {
//     this.title = title;
//     this.code = code;
//     this.credits = credits;
//   }
//
//   public void Display()
//   {
//     Console.WriteLine($"{code}: {title} ({credits} hrs)");
//   }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Course c1 = new Course("Object-Oriented Programming", "CS 210", 3);
//     Course c2 = new Course("File Processing", "CS 221", 3);
//     c1.Display();
//     c2.Display();
//   }
// }`,
//       expectedOutput: "CS 210: Object-Oriented Programming (3 hrs)\nCS 221: File Processing (3 hrs)",
//     },
//     exercise: {
//       question: "أي عبارة خاطئة بخصوص الـ Constructor في C#؟",
//       options: [
//         "اسمه يطابق اسم الكلاس",
//         "يجب أن يبدأ بـ void كنوع إرجاع",
//         "يُستدعى تلقائياً عند استخدام new",
//         "يمكن عمل Overloading له بأكثر من صيغة",
//       ],
//       correctIndex: 1,
//       explanation: "الـ Constructor لا يأخذ أي نوع إرجاع على الإطلاق، ولا حتى void.",
//     },
//   },
//   {
//     id: "access-modifiers",
//     trackId: "oop",
//     titleAr: "محددات الوصول (Access Modifiers)",
//     titleEn: "C# Access Modifiers",
//     summary: "التحكم في صلاحية رؤية الكلاسات والحقول والدوال عبر public، private، protected، و internal.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_access_modifiers.php",
//     sections: [
//       {
//         heading: "مقارنة محددات الوصول الأربعة",
//         body: "تحدد Access Modifiers من يستطيع الوصول لأعضاء الكلاس، وهي حجر الأساس لتحقيق التغليف (Encapsulation):",
//         table: {
//           headers: ["المحدد", "نطاق الوصول المسموح"],
//           rows: [
//             ["public", "متاح من أي كلاس وأي مشروع آخر"],
//             ["private", "متاح فقط داخل نفس الكلاس (وهو الافتراضي لأعضاء الكلاس في C#!)"],
//             ["protected", "متاح داخل نفس الكلاس والكلاسات الموروثة منه (Derived Classes)"],
//             ["internal", "متاح داخل نفس المشروع / الـ Assembly فقط (وهو الافتراضي للكلاس نفسه)"],
//           ],
//         },
//         tip: "معلومة ذهبية للامتحان: إذا لم تكتب محدد وصول لـ Field أو Method داخل كلاس في C#، يكون الافتراضي تلقائياً private!",
//       },
//     ],
//     playground: {
//       title: "حماية حقل private وكشفه عبر دالة public",
//       code: `using System;
//
// class BankAccount
// {
//   private double balance = 1000;
//
//   public void Deposit(double amount)
//   {
//     if (amount > 0) balance += amount;
//   }
//
//   public double GetBalance()
//   {
//     return balance;
//   }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     BankAccount acc = new BankAccount();
//     acc.Deposit(500);
//     // acc.balance = -999; // Error! balance is private
//     Console.WriteLine("Safe Balance: $" + acc.GetBalance());
//   }
// }`,
//       expectedOutput: "Safe Balance: $1500",
//     },
//     exercise: {
//       question: "ما هو محدد الوصول الافتراضي (Default) لحقل أو دالة داخل Class في C# إذا لم يُكتب محدد صريح؟",
//       options: ["public", "protected", "private", "internal"],
//       correctIndex: 2,
//       explanation: "في C# أعضاء الكلاس (Fields & Methods) تكون private افتراضياً، بينما الكلاس نفسه يكون internal افتراضياً.",
//     },
//   },
//   {
//     id: "properties-encapsulation",
//     trackId: "oop",
//     titleAr: "التغليف والخصائص (Properties & Encapsulation)",
//     titleEn: "C# Properties (get & set) & Encapsulation",
//     summary: "حماية البيانات الحساسة عبر Properties (get و set)، التحقق من القيم Validation، و Auto-Implemented Properties.",
//     readTimeMin: 5,
//     w3RefSlug: "cs_properties.php",
//     sections: [
//       {
//         heading: "كيف تحقق Encapsulation بأناقة في C#؟",
//         body: "التغليف يعني جعل الحقول private وتوفير بوابة آمنة لقراءتها وتعديلها عبر Properties تحتوي على get (للقراءة) و set (للتعديل مع إمكانية وضع شروط Validation).",
//         bullets: [
//           "Property كاملة للتحقق من القيمة: تمنع مثلاً إدخال عمر سالب أو راتب أقل من صفر",
//           "Auto-Implemented Property (مختصرة): public string Name { get; set; } — ينشئ المترجم الحقل الخفي تلقائياً",
//           "Read-Only Property: بكتابة get فقط بدون set (أو private set;)",
//         ],
//       },
//     ],
//     playground: {
//       title: "التحقق من القيمة داخل Property (get / set)",
//       code: `using System;
//
// class Person
// {
//   private int age;
//   public string Name { get; set; }
//
//   public int Age
//   {
//     get { return age; }
//     set
//     {
//       if (value >= 0 && value <= 120) age = value;
//       else Console.WriteLine("Invalid age rejected!");
//     }
//   }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Person p = new Person();
//     p.Name = "Youssef";
//     p.Age = 21;
//     p.Age = -5; // Rejected by setter validation!
//     Console.WriteLine($"{p.Name} is {p.Age} years old.");
//   }
// }`,
//       expectedOutput: "Invalid age rejected!\nYoussef is 21 years old.",
//     },
//     exercise: {
//       question: "في خاصية (Property) من نوع set، ما اسم الكلمة التي تمثل القيمة الجديدة الممررة من المستخدم؟",
//       options: ["input", "val", "value", "this"],
//       correctIndex: 2,
//       explanation: "داخل كتلة set، تمثل الكلمة الضمنية value القيمة التي يحاول المستخدم إسنادها للخاصية.",
//     },
//   },
//   {
//     id: "static",
//     trackId: "oop",
//     titleAr: "الكلمة المفتاحية Static",
//     titleEn: "C# Static Keyword",
//     summary: "الفرق بين الأعضاء التابعة للكلاس (static) والأعضاء التابعة للكائنات (instance)، وكيفية عدّ الكائنات المنشأة.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_static.php",
//     sections: [
//       {
//         heading: "متى نستخدم static؟",
//         body: "العضو الـ static ينتمي إلى الكلاس نفسه وليس لكائن بعينه، وتوجد منه نسخة واحدة فقط مشتركة بين جميع كائنات الكلاس في الذاكرة.",
//         bullets: [
//           "Static Field: مشترك بين كل الكائنات (ممتاز لعمل عدّاد للطلاب TotalStudents)",
//           "Static Method: تُستدعى باسم الكلاس مباشرة (مثل Math.Sqrt) ولا تستطيع الوصول مباشرة لحقول غير static",
//           "Static Class: لا يمكن إنشاء كائن منه بـ new، وكل أعضائه يجب أن تكون static",
//         ],
//       },
//     ],
//     playground: {
//       title: "عدّاد مشترك (Static Counter) لجميع كائنات الكلاس",
//       code: `using System;
//
// class Student
// {
//   public string Name;
//   public static int TotalCount = 0;
//
//   public Student(string name)
//   {
//     this.Name = name;
//     Student.TotalCount++;
//   }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Student s1 = new Student("Mona");
//     Student s2 = new Student("Karim");
//     Student s3 = new Student("Nour");
//
//     Console.WriteLine("Created students: " + Student.TotalCount);
//   }
// }`,
//       expectedOutput: "Created students: 3",
//     },
//     exercise: {
//       question: "هل يمكن إنشاء كائن باستخدام new من كلاس معرّف بـ static class؟",
//       options: ["نعم دائماً", "لا، الكلاس الـ static لا يُنشأ منه كائنات", "فقط إذا كان له Constructor", "فقط داخل Main"],
//       correctIndex: 1,
//       explanation: "الـ static class لا يمكن عمل Instantiate له بـ new وتُستدعى دواله مباشرة باسم الكلاس (مثل كلاس Math).",
//     },
//   },
//   {
//     id: "inheritance",
//     trackId: "oop",
//     titleAr: "الوراثة (Inheritance, base & sealed)",
//     titleEn: "C# Inheritance",
//     summary: "إعادة استخدام الكود بالوراثة باستخدام النقطتين (: )، استدعاء الـ Base Constructor، ومنع الوراثة بـ sealed.",
//     readTimeMin: 5,
//     w3RefSlug: "cs_inheritance.php",
//     sections: [
//       {
//         heading: "الكلاس الأب (Base) والكلاس الابن (Derived)",
//         body: "الوراثة تسمح لكلاس ابن (Derived / Child) أن يرث الحقول والدوال من كلاس أب (Base / Parent) باستخدام الرمز (:)، مما يقلل التكرار ويبني علاقات (IS-A) واضحة مثل: Car IS-A Vehicle.",
//         bullets: [
//           "صيغة الوراثة: class Car : Vehicle",
//           "الكلمة base تُستخدم لاستدعاء Constructor أو دالة من الكلاس الأب",
//           "في C# لا توجد وراثة متعددة للكلاسات (Single Inheritance فقط: الكلاس يرث من أب واحد فقط، لكنه يطبق عدة Interfaces)",
//           "الكلمة sealed قبل class تمنع أي كلاس آخر من الوراثة منه: sealed class Secret { }",
//         ],
//       },
//     ],
//     playground: {
//       title: "وراثة Car من Vehicle مع base",
//       code: `using System;
//
// class Vehicle
// {
//   public string brand;
//
//   public Vehicle(string brand)
//   {
//     this.brand = brand;
//   }
//
//   public void Honk()
//   {
//     Console.WriteLine($"{brand}: Beep beep!");
//   }
// }
//
// class Car : Vehicle
// {
//   public string modelName;
//
//   public Car(string brand, string model) : base(brand)
//   {
//     this.modelName = model;
//   }
//
//   public void ShowInfo()
//   {
//     Console.WriteLine($"Car: {brand} {modelName}");
//   }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Car myCar = new Car("Ford", "Mustang");
//     myCar.Honk();
//     myCar.ShowInfo();
//   }
// }`,
//       expectedOutput: "Ford: Beep beep!\nCar: Ford Mustang",
//     },
//     exercise: {
//       question: "ما الكلمة المفتاحية التي تمنع أي كلاس آخر من الوراثة من كلاس معين في C#؟",
//       options: ["final", "locked", "sealed", "static"],
//       correctIndex: 2,
//       explanation: "في C# نستخدم sealed (مقابل final في Java) لمنع وراثة الكلاس.",
//     },
//   },
//   {
//     id: "polymorphism",
//     trackId: "oop",
//     titleAr: "تعدد الأشكال (Polymorphism: virtual & override)",
//     titleEn: "C# Polymorphism",
//     summary: "أهم موضوع في CS 210: تنفيذ نفس الدالة بسلوك مختلف في الكلاسات الموروثة باستخدام virtual و override.",
//     readTimeMin: 5,
//     w3RefSlug: "cs_polymorphism.php",
//     sections: [
//       {
//         heading: "كيف يعمل Runtime Polymorphism في C#؟",
//         body: "تعدد الأشكال يعني «أشكال كثيرة»: نستطيع تخزين كائنات مختلفة (Dog, Cat) داخل مصفوفة من النوع الأب (Animal) واستدعاء نفس الدالة AnimalSound() فيتصرف كل كائن بطريقته الخاصة!",
//         bullets: [
//           "في الكلاس الأب: نضع الكلمة virtual أمام الدالة للسماح بإعادة تعريفها",
//           "في الكلاس الابن: نضع الكلمة override لتقديم التنفيذ الجديد للدالة",
//           "بدون virtual و override (إذا استخدمت new أو لم تكتب شيئاً)، يحدث Method Hiding ويُنفذ كود الأب عند الاستدعاء من مرجع الأب!",
//         ],
//         tip: "سؤال امتحان أكيد في CS 210: إذا كان Animal a = new Dog(); واستدعينا a.AnimalSound()؛ فمع virtual/override يُنفذ كود Dog، وبدونهما يُنفذ كود Animal!",
//       },
//     ],
//     playground: {
//       title: "تعدد الأشكال مع virtual و override",
//       code: `using System;
//
// class Animal
// {
//   public virtual void MakeSound()
//   {
//     Console.WriteLine("The animal makes a sound");
//   }
// }
//
// class Cat : Animal
// {
//   public override void MakeSound()
//   {
//     Console.WriteLine("Cat says: Meow!");
//   }
// }
//
// class Dog : Animal
// {
//   public override void MakeSound()
//   {
//     Console.WriteLine("Dog says: Woof!");
//   }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Animal[] pets = { new Animal(), new Cat(), new Dog() };
//     foreach (Animal pet in pets)
//     {
//       pet.MakeSound();
//     }
//   }
// }`,
//       expectedOutput: "The animal makes a sound\nCat says: Meow!\nDog says: Woof!",
//     },
//     exercise: {
//       question: "ما الكلمتان المفتاحيتان المطلوبتان لتحقيق Method Overriding الحقيقي (Runtime Polymorphism) في C#؟",
//       options: [
//         "static في الأب و const في الابن",
//         "virtual في الأب و override في الابن",
//         "sealed في الأب و new في الابن",
//         "private في الأب و public في الابن",
//       ],
//       correctIndex: 1,
//       explanation: "نضع virtual (أو abstract) في دالة الكلاس الأب، و override في دالة الكلاس الابن لتحقيق Runtime Polymorphism.",
//     },
//   },
//   {
//     id: "abstraction",
//     trackId: "oop",
//     titleAr: "التجريد (Abstract Classes & Methods)",
//     titleEn: "C# Abstraction",
//     summary: "إخفاء التفاصيل وإلزام الكلاسات الموروثة بتطبيق دوال محددة باستخدام abstract class و abstract method.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_abstract.php",
//     sections: [
//       {
//         heading: "قواعد الكلاس المجرد (Abstract Class)",
//         body: "التجريد هو إظهار ما يفعله الكائن وإخفاء كيف يفعله. الكلاس الـ abstract يعمل كـ «عقد وقالب أب» لا يمكن إنشاء كائن مباشر منه.",
//         bullets: [
//           "لا يمكنك كتابة new Shape() إذا كان Shape معرفاً بـ abstract class",
//           "الدالة الـ abstract ليس لها جسم (تنتهي بـ ;) ويجب وجودها فقط داخل abstract class",
//           "يمكن للـ abstract class أن يحتوي أيضاً على دوال عادية مكتملة وحقول و Constructors",
//           "أي كلاس عادي يرث من abstract class مُجبر على عمل override لكل دواله الـ abstract",
//         ],
//       },
//     ],
//     playground: {
//       title: "كلاس مجرد Shape وكلاسات Circle و Rectangle",
//       code: `using System;
//
// abstract class Shape
// {
//   public abstract double Area();
//
//   public void PrintType(string name)
//   {
//     Console.WriteLine($"{name} Area = {Area():F2}");
//   }
// }
//
// class Circle : Shape
// {
//   public double Radius;
//   public Circle(double r) { Radius = r; }
//   public override double Area() { return Math.Pow(Radius, 2) * 3.14159; }
// }
//
// class Rectangle : Shape
// {
//   public double W, H;
//   public Rectangle(double w, double h) { W = w; H = h; }
//   public override double Area() { return W * H; }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Shape c = new Circle(5);
//     Shape r = new Rectangle(4, 6);
//     c.PrintType("Circle");
//     r.PrintType("Rectangle");
//   }
// }`,
//       expectedOutput: "Circle Area = 78.54\nRectangle Area = 24.00",
//     },
//     exercise: {
//       question: "هل يمكن إنشاء كائن مباشر باستخدام new من abstract class؟",
//       options: [
//         "نعم دائماً",
//         "لا، يجب الوراثة منه أولاً في كلاس عادي ثم إنشاء كائن من الابن",
//         "فقط إذا لم يحتوِ على دوال abstract",
//         "نعم داخل نفس الـ namespace",
//       ],
//       correctIndex: 1,
//       explanation: "لا يمكن إنشاء كائن مباشر من abstract class، ولكن يمكن استخدامه كمرجع يشير لكائن من كلاس ابن مثل Shape s = new Circle(5);.",
//     },
//   },
//   {
//     id: "interfaces",
//     trackId: "oop",
//     titleAr: "الواجهات وتعدد الواجهات (Interfaces)",
//     titleEn: "C# Interface & Multiple Interfaces",
//     summary: "بناء عقود برمجية نقية بـ interface، وتطبيق أكثر من Interface في نفس الكلاس لحل قيد الوراثة الأحادية.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_interface.php",
//     sections: [
//       {
//         heading: "الفرق بين Interface و Abstract Class (سؤال امتحان كلاسيكي!)",
//         body: "الـ Interface هو عقد كامل يحدد الدوال والخصائص التي يجب أن يوفرها الكلاس. يُفضل بدء اسمه بحرف I مثل IAnimal أو IPayable.",
//         table: {
//           headers: ["المقارنة", "Abstract Class", "Interface"],
//           rows: [
//             ["تعدد التطبيق", "الكلاس يرث من abstract class واحد فقط", "الكلاس يطبق عدة Interfaces بفاصلة (:)"],
//             ["الحقول (Fields) والـ Constructors", "يمكن أن يحتوي Fields و Constructors", "لا يحتوي Instance Fields ولا Constructors"],
//             ["محددات الوصول", "يدعم public / protected / private", "أعضاؤه public و abstract افتراضياً"],
//             ["كلمة override عند التطبيق", "مطلوبة (override)", "غير مطلوبة عند تطبيق دوال الـ Interface"],
//           ],
//         },
//       },
//     ],
//     playground: {
//       title: "تطبيق أكثر من Interface على نفس الكلاس",
//       code: `using System;
//
// interface IFlyable
// {
//   void Fly();
// }
//
// interface ISwimmable
// {
//   void Swim();
// }
//
// class Duck : IFlyable, ISwimmable
// {
//   public void Fly()
//   {
//     Console.WriteLine("Duck is flying high!");
//   }
//
//   public void Swim()
//   {
//     Console.WriteLine("Duck is swimming in the lake!");
//   }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Duck d = new Duck();
//     d.Fly();
//     d.Swim();
//   }
// }`,
//       expectedOutput: "Duck is flying high!\nDuck is swimming in the lake!",
//     },
//     exercise: {
//       question: "كيف نحقق ما يشبه «الوراثة المتعددة» (Multiple Inheritance) في C#؟",
//       options: [
//         "بوراثة كلاسين بفاصلة class C : A, B",
//         "بتطبيق أكثر من Interface مثل class Duck : IFlyable, ISwimmable",
//         "باستخدام static class",
//         "لا يمكن نهائياً بأي طريقة",
//       ],
//       correctIndex: 1,
//       explanation: "C# تمنع وراثة أكثر من كلاس واحد، لكنها تسمح للكلاس بتطبيق أي عدد من الـ Interfaces.",
//     },
//   },
//   {
//     id: "enums-structs",
//     trackId: "oop",
//     titleAr: "التعدادات والهياكل (Enums & Structs)",
//     titleEn: "C# Enums & Structs",
//     summary: "تعريف ثوابت مسماة مقروءة بـ enum، وبناء أنواع قيم خفيفة بـ struct مع الفرق بين Class (Reference) و Struct (Value).",
//     readTimeMin: 4,
//     w3RefSlug: "cs_enums.php",
//     sections: [
//       {
//         heading: "التعدادات (Enums)",
//         body: "الـ enum عبارة عن مجموعة ثوابت مسماة (Read-Only Constants) تجعل الكود أوضح مثل أيام الأسبوع أو مستويات الصعوبة (Low = 0, Medium = 1, High = 2).",
//       },
//       {
//         heading: "الفرق بين Struct و Class",
//         body: "كلاهما يجمع بيانات ودوال، لكن الفرق الجوهري في الذاكرة:",
//         table: {
//           headers: ["المقارنة", "struct", "class"],
//           rows: [
//             ["نوع الذاكرة", "Value Type (يُخزن على Stack ويُنسخ بالقيمة)", "Reference Type (يُخزن على Heap ويُنسخ بالمرجع)"],
//             ["الوراثة", "لا يدعم وراثة الكلاسات (يمكنه تطبيق Interface)", "يدعم الوراثة الكاملة"],
//             ["متى نستخدمه؟", "بيانات صغيرة وبسيطة مثل Point(x, y) أو Color", "معظم الكيانات والأنظمة في OOP"],
//           ],
//         },
//       },
//     ],
//     playground: {
//       title: "استخدام Enum مع switch و Struct للنقطة الهندسية",
//       code: `using System;
//
// enum Level { Low = 1, Medium = 2, High = 3 }
//
// struct Point
// {
//   public int X;
//   public int Y;
//   public Point(int x, int y) { X = x; Y = y; }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Level difficulty = Level.High;
//     Console.WriteLine("Level value: " + (int)difficulty);
//
//     Point p = new Point(3, 4);
//     Console.WriteLine($"Point = ({p.X}, {p.Y})");
//   }
// }`,
//       expectedOutput: "Level value: 3\nPoint = (3, 4)",
//     },
//     exercise: {
//       question: "ما الفرق الأساسي في الذاكرة بين struct و class في C#؟",
//       options: [
//         "struct من نوع Value Type بينما class من نوع Reference Type",
//         "class لا يحتوي دوال",
//         "struct يدعم الوراثة المتعددة",
//         "لا يوجد أي فرق",
//       ],
//       correctIndex: 0,
//       explanation: "الـ struct هو Value Type (تُنسخ القيم عند الإسناد)، بينما الـ class هو Reference Type (يُنسخ المرجع فقط).",
//     },
//   },
//
//   // ==================== TRACK 4: ERRORS & DATA STRUCTURES ====================
//   {
//     id: "exceptions",
//     trackId: "collections",
//     titleAr: "معالجة الأخطاء والاستثناءات (Exceptions)",
//     titleEn: "C# Exceptions (try, catch, finally, throw)",
//     summary: "حماية البرنامج من الانهيار المفاجئ وقت التشغيل باستخدام try و catch و finally وإطلاق استثناءات مخصصة بـ throw.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_exceptions.php",
//     sections: [
//       {
//         heading: "بنية try / catch / finally",
//         body: "عند حدوث خطأ أثناء التشغيل (مثل القسمة على صفر أو فهرس خارج حدود المصفوفة)، يطلق C# استثناءً (Exception). لالتقاطه بأمان نستخدم:",
//         bullets: [
//           "try: تضع بداخله الكود الذي قد يسبب خطأ",
//           "catch (Exception e): يعمل فقط عند حدوث خطأ، ويعرض السبب عبر e.Message",
//           "finally: اختياري، لكنه يُنفذ دائماً سواء حدث خطأ أم لا (ممتاز لإغلاق الملفات والاتصالات)",
//           "throw: لإطلاق خطأ متعمّد عند مخالفة شرط منطقي (مثل عمر أقل من 18)",
//         ],
//       },
//     ],
//     playground: {
//       title: "التقاط استثناء وإطلاق خطأ مخصص بـ throw",
//       code: `using System;
//
// class Program
// {
//   static void CheckAge(int age)
//   {
//     if (age < 18)
//       throw new ArithmeticException("Access denied - You must be at least 18.");
//     Console.WriteLine("Access granted!");
//   }
//
//   static void Main(string[] args)
//   {
//     try
//     {
//       CheckAge(15);
//     }
//     catch (Exception e)
//     {
//       Console.WriteLine("Caught Error: " + e.Message);
//     }
//     finally
//     {
//       Console.WriteLine("Finally block always runs!");
//     }
//   }
// }`,
//       expectedOutput: "Caught Error: Access denied - You must be at least 18.\nFinally block always runs!",
//     },
//     exercise: {
//       question: "أي جزء من جملة try/catch/finally يُنفَّذ دائماً سواء حدث خطأ أو لم يحدث؟",
//       options: ["try فقط", "catch فقط", "finally", "throw"],
//       correctIndex: 2,
//       explanation: "كتلة finally مضمونة التنفيذ في جميع الحالات، ولذلك تُستخدم لتنظيف الموارد وإغلاق الملفات.",
//     },
//   },
//   {
//     id: "list",
//     trackId: "collections",
//     titleAr: "القوائم الديناميكية (List<T>)",
//     titleEn: "C# List<T>",
//     summary: "مصفوفة ديناميكية يتغير حجمها تلقائياً مع Add، Remove، Contains، Sort، و Count من System.Collections.Generic.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_list.php",
//     sections: [
//       {
//         heading: "لماذا نستخدم List<T> بدلاً من Array؟",
//         body: "المصفوفة العادية حجمها ثابت لا يزيد ولا ينقص بعد إنشائها، أما List<T> فتنمو وتنكمش تلقائياً عند إضافة أو حذف عناصر.",
//         bullets: [
//           "إضافة عنصر: list.Add(item) — حذف عنصر: list.Remove(item) أو list.RemoveAt(index)",
//           "عدد العناصر: list.Count (وليس Length)",
//           "التحقق والترتيب: list.Contains(x) و list.Sort()",
//         ],
//       },
//     ],
//     playground: {
//       title: "إدارة قائمة طلاب بـ List<string>",
//       code: `using System;
// using System.Collections.Generic;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     List<string> students = new List<string>();
//     students.Add("Ziad");
//     students.Add("Amira");
//     students.Add("Tarek");
//     students.Sort();
//
//     Console.WriteLine("Count: " + students.Count);
//     foreach (string s in students)
//     {
//       Console.WriteLine("- " + s);
//     }
//   }
// }`,
//       expectedOutput: "Count: 3\n- Amira\n- Tarek\n- Ziad",
//     },
//     exercise: {
//       question: "ما الخاصية التي ترجع عدد العناصر الموجودة في List<T>؟",
//       options: ["Length", "Size", "Count", "Capacity"],
//       correctIndex: 2,
//       explanation: "في المصفوفات نستخدم Length، أما في List<T> ومعظم الـ Collections فنستخدم Count.",
//     },
//   },
//   {
//     id: "dictionary",
//     trackId: "collections",
//     titleAr: "القواميس (Dictionary<TKey, TValue>)",
//     titleEn: "C# Dictionary",
//     summary: "تخزين بيانات كأزواج مفتاح وقيمة (Key-Value) مع بحث فوري بسرعة O(1) باستخدام Hash Table.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_dictionary.php",
//     sections: [
//       {
//         heading: "متى نستخدم Dictionary؟",
//         body: "يخزن Dictionary القيم مرتبطة بمفتاح فريد (Unique Key)، مما يتيح الوصول لأي قيمة في زمن ثابت O(1) تقريباً (وهو تطبيق عملي لموضوع Hashing في File Processing!).",
//         bullets: [
//           "إضافة: grades.Add(\"CS210\", 98); أو grades[\"CS221\"] = 99;",
//           "التحقق قبل القراءة: grades.ContainsKey(\"CS210\")",
//           "المرور على الأزواج: foreach (var pair in grades) -> pair.Key و pair.Value",
//         ],
//       },
//     ],
//     playground: {
//       title: "قاموس درجات المواد باستخدام Dictionary",
//       code: `using System;
// using System.Collections.Generic;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Dictionary<string, int> grades = new Dictionary<string, int>();
//     grades.Add("OOP", 96);
//     grades.Add("File Processing", 99);
//     grades.Add("Assembly", 92);
//
//     Console.WriteLine("File Processing Grade: " + grades["File Processing"]);
//     foreach (var item in grades)
//     {
//       Console.WriteLine($"{item.Key} => {item.Value}");
//     }
//   }
// }`,
//       expectedOutput: "File Processing Grade: 99\nOOP => 96\nFile Processing => 99\nAssembly => 92",
//     },
//     exercise: {
//       question: "ما التعقيد الزمني المتوسط للبحث عن مفتاح داخل Dictionary<TKey, TValue>؟",
//       options: ["O(n²)", "O(n)", "O(log n)", "O(1)"],
//       correctIndex: 3,
//       explanation: "يعتمد Dictionary داخلياً على Hash Table، لذا فمتوسط زمن البحث والإضافة هو O(1).",
//     },
//   },
//   {
//     id: "collections",
//     trackId: "collections",
//     titleAr: "HashSet و Stack و Queue",
//     titleEn: "C# HashSet, Stack & Queue",
//     summary: "منع التكرار بـ HashSet، تطبيق LIFO عبر Stack، وتطبيق FIFO عبر Queue في هياكل البيانات.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_data_structures.php",
//     sections: [
//       {
//         heading: "متى تختار كل هيكل بيانات؟",
//         body: "مكتبة System.Collections.Generic تعطيك هياكل بيانات جاهزة ومحسّنة لكل مشكلة:",
//         table: {
//           headers: ["الهيكل", "المبدأ", "أهم الدوال"],
//           rows: [
//             ["HashSet<T>", "مجموعة عناصر فريدة بدون تكرار", "Add(), Remove(), Contains()"],
//             ["Stack<T>", "LIFO (آخر ما يدخل أول ما يخرج)", "Push(), Pop(), Peek()"],
//             ["Queue<T>", "FIFO (أول ما يدخل أول ما يخرج)", "Enqueue(), Dequeue(), Peek()"],
//           ],
//         },
//       },
//     ],
//     playground: {
//       title: "تطبيق عملي على HashSet و Stack و Queue",
//       code: `using System;
// using System.Collections.Generic;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     HashSet<string> tags = new HashSet<string>();
//     tags.Add("C#");
//     tags.Add("OOP");
//     tags.Add("C#"); // Duplicate ignored!
//     Console.WriteLine("Unique tags count: " + tags.Count);
//
//     Stack<string> history = new Stack<string>();
//     history.Push("Home");
//     history.Push("CS210");
//     Console.WriteLine("Stack Pop (LIFO): " + history.Pop());
//
//     Queue<string> printer = new Queue<string>();
//     printer.Enqueue("Doc1");
//     printer.Enqueue("Doc2");
//     Console.WriteLine("Queue Dequeue (FIFO): " + printer.Dequeue());
//   }
// }`,
//       expectedOutput: "Unique tags count: 2\nStack Pop (LIFO): CS210\nQueue Dequeue (FIFO): Doc1",
//     },
//     exercise: {
//       question: "أي هيكل بيانات يعمل بمبدأ LIFO (Last In, First Out)؟",
//       options: ["Queue", "Stack", "HashSet", "Dictionary"],
//       correctIndex: 1,
//       explanation: "المكدس Stack يعمل بمبدأ LIFO (مثل تراجع Undo أو Call Stack)، بينما الطابور Queue يعمل بمبدأ FIFO.",
//     },
//   },
//
//   // ==================== TRACK 5: ADVANCED ====================
//   {
//     id: "files",
//     trackId: "advanced",
//     titleAr: "التعامل مع الملفات (C# Files - System.IO)",
//     titleEn: "C# Files (System.IO)",
//     summary: "قراءة وكتابة وإلحاق الملفات باستخدام File و StreamWriter و StreamReader (مرتبط مباشرة بمقرر File Processing!).",
//     readTimeMin: 4,
//     w3RefSlug: "cs_files.php",
//     sections: [
//       {
//         heading: "أهم دوال كلاس File في System.IO",
//         body: "يُوفر النطاق System.IO أدوات سريعة لقراءة وكتابة الملفات على القرص الصلب:",
//         table: {
//           headers: ["الدالة / الكلاس", "الوظيفة"],
//           rows: [
//             ["File.WriteAllText(path, text)", "ينشئ ملفاً ويكتب بداخله (أو يستبدل محتواه القديم)"],
//             ["File.AppendAllText(path, text)", "يضيف نصاً في نهاية الملف مع الحفاظ على محتواه السابق"],
//             ["File.ReadAllText(path)", "يقرأ محتوى الملف كاملاً في متغير string واحد"],
//             ["File.Exists(path)", "يتحقق هل الملف موجود بالفعل أم لا"],
//             ["StreamWriter(path, true)", "البارامتر true يعني Append (الإضافة دون مسح القديم)"],
//             ["StreamReader.ReadLine()", "يقرأ سطراً بسطر ويرجع null عند نهاية الملف"],
//           ],
//         },
//         tip: "اربط هذا الدرس بمقرر CS 221 (File Processing): FileStream يتعامل مع Raw Bytes، بينما StreamReader/StreamWriter يتعاملان مع نصوص بـ Encoding (مثل UTF-8)!",
//       },
//     ],
//     playground: {
//       title: "كتابة وقراءة ملف باستخدام System.IO.File",
//       code: `using System;
// using System.IO;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     string writeText = "Hello CIC Cloud from C# Files!";
//     File.WriteAllText("cic_notes.txt", writeText);
//
//     string readText = File.ReadAllText("cic_notes.txt");
//     Console.WriteLine("File content: " + readText);
//   }
// }`,
//       expectedOutput: "File content: Hello CIC Cloud from C# Files!",
//     },
//     exercise: {
//       question: "ماذا يعني تمرير true كمعامل ثانٍ في new StreamWriter(\"notes.txt\", true)؟",
//       options: [
//         "مسح الملف قبل الكتابة",
//         "الإضافة في نهاية الملف (Append) مع الحفاظ على المحتوى الموجود",
//         "تشفير الملف تلقائياً",
//         "فتح الملف للقراءة فقط",
//       ],
//       correctIndex: 1,
//       explanation: "المعامل الثاني هو append؛ عند تمرير true يتم إلحاق النص الجديد بنهاية الملف دون حذف القديم.",
//     },
//   },
//   {
//     id: "datetime",
//     trackId: "advanced",
//     titleAr: "التاريخ والوقت (DateTime)",
//     titleEn: "C# Date and Time",
//     summary: "قراءة الوقت الحالي DateTime.Now، استخراج السنة والشهر واليوم، وتنسيق التاريخ بصيغ مخصصة.",
//     readTimeMin: 3,
//     w3RefSlug: "cs_date.php",
//     sections: [
//       {
//         heading: "العمل مع DateTime",
//         body: "يُستخدم الهيكل DateTime لتمثيل التواريخ والأوقات وإجراء عمليات عليها مثل تنسيقها بـ ToString(\"yyyy-MM-dd\") أو استخراج Year و Month و DayOfWeek.",
//       },
//     ],
//     playground: {
//       title: "قراءة وتنسيق التاريخ والوقت الحالي",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     DateTime now = DateTime.Now;
//     Console.WriteLine("Year: " + now.Year);
//     Console.WriteLine("Day of Week: " + now.DayOfWeek);
//     Console.WriteLine("Formatted: " + now.ToString("yyyy-MM-dd HH:mm"));
//   }
// }`,
//       expectedOutput: "Year: 2026\nDay of Week: Sunday\nFormatted: 2026-12-13 01:00",
//     },
//     exercise: {
//       question: "أي خاصية في DateTime ترجع التاريخ والوقت الحاليين للجهاز؟",
//       options: ["DateTime.Current", "DateTime.Now", "DateTime.Time()", "DateTime.Local()"],
//       correctIndex: 1,
//       explanation: "DateTime.Now ترجع كائن DateTime يمثل التاريخ والوقت المحلي الحالي.",
//     },
//   },
//   {
//     id: "nullable",
//     trackId: "advanced",
//     titleAr: "الأنواع القابلة للفراغ (Nullable Types, ?? & ?.)",
//     titleEn: "C# Nullable Types",
//     summary: "السماح للأنواع القيمية مثل int بحمل null باستخدام (?) وتجنب NullReferenceException عبر ?? و ?.",
//     readTimeMin: 3,
//     w3RefSlug: "cs_nullable.php",
//     sections: [
//       {
//         heading: "تجنب أخطاء Null بأمان",
//         body: "في C#، الأنواع القيمية (مثل int و bool) لا تقبل null افتراضياً. بوضع علامة الاستفهام (int?) تصبح Nullable:",
//         bullets: [
//           "int? bonus = null; — يسمح بتخزين رقم أو null",
//           "معامل الدمج الفارغ (Null-Coalescing ??): int finalBonus = bonus ?? 0; (يعطي 0 لو كان bonus يساوي null)",
//           "معامل الوصول الآمن (Null-Conditional ?.): name?.Length يرجع null بدل ما يوقف البرنامج لو name فارغ",
//         ],
//       },
//     ],
//     playground: {
//       title: "استخدام Nullable ومعامل ?? الآمن",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     int? bonus = null;
//     int finalScore = 90 + (bonus ?? 5);
//     Console.WriteLine("Final Score: " + finalScore);
//
//     string nickname = null;
//     Console.WriteLine("Display Name: " + (nickname ?? "CIC Student"));
//   }
// }`,
//       expectedOutput: "Final Score: 95\nDisplay Name: CIC Student",
//     },
//     exercise: {
//       question: "ما ناتج: string s = null; string res = s ?? \"Default\";",
//       options: ["null", "\"Default\"", "خطأ NullReferenceException", "نص فارغ \"\""],
//       correctIndex: 1,
//       explanation: "المعامل ?? يعيد القيمة اليسرى إن لم تكن null، وإلا يعيد القيمة اليمنى الاحتياطية (\"Default\").",
//     },
//   },
//   {
//     id: "generics",
//     trackId: "advanced",
//     titleAr: "القوالب العامة (C# Generics<T>)",
//     titleEn: "C# Generics",
//     summary: "كتابة كلاسات ودوال مرنة تعمل مع أي نوع بيانات مع الحفاظ الكامل على Type Safety والأداء.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_generics.php",
//     sections: [
//       {
//         heading: "فكرة Generics<T>",
//         body: "بدلاً من كتابة كلاس IntBox وآخر StringBox، نكتب كلاساً عاماً واحداً Box<T> حيث يمثل T نوعاً عاماً يُحدد عند الاستخدام (مثل Box<int> أو Box<string>).",
//         bullets: [
//           "إعادة استخدام الكود لجميع الأنواع بدون تكرار",
//           "أمان الأنواع (Type Safety) وقت الترجمة بدون الحاجة لـ Casting",
//           "أداء أعلى لأنها تتجنب Boxing / Unboxing",
//         ],
//       },
//     ],
//     playground: {
//       title: "إنشاء كلاس عام Box<T> يعمل مع int و string",
//       code: `using System;
//
// class Box<T>
// {
//   public T Content;
//   public Box(T content) { Content = content; }
//   public void Show() { Console.WriteLine("Box holds: " + Content); }
// }
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Box<int> numBox = new Box<int>(2026);
//     Box<string> strBox = new Box<string>("CS 210 OOP");
//     numBox.Show();
//     strBox.Show();
//   }
// }`,
//       expectedOutput: "Box holds: 2026\nBox holds: CS 210 OOP",
//     },
//     exercise: {
//       question: "ما الفائدة الرئيسية من استخدام Generics مثل List<T> بدلاً من ArrayList القديمة؟",
//       options: [
//         "أمان الأنواع (Type Safety) ومنع أخطاء التحويل مع أداء أفضل",
//         "تسمح بتخزين نص ورقم في نفس القائمة دائماً",
//         "لا تحتاج ذاكرة",
//         "تعمل فقط مع الأرقام الصحيحة",
//       ],
//       correctIndex: 0,
//       explanation: "Generics تفرض التحقق من النوع وقت الترجمة وتمنع تكلفة Boxing/Unboxing للأنواع القيمية.",
//     },
//   },
//   {
//     id: "lambda-linq",
//     trackId: "advanced",
//     titleAr: "تعبيرات Lambda و LINQ",
//     titleEn: "C# Lambda Expressions & LINQ",
//     summary: "كتابة دوال سطرية سريعة بسهم (=>) والاستعلام عن المصفوفات والقوائم بـ Where و Select و OrderBy.",
//     readTimeMin: 5,
//     w3RefSlug: "cs_linq.php",
//     sections: [
//       {
//         heading: "قوة Lambda (=>) مع LINQ",
//         body: "الـ Lambda Expression هي دالة مختصرة بلا اسم تُكتب بالصيغة (input) => expression، وتُستخدم بكثرة مع LINQ (Language Integrated Query) لفلترة البيانات وتحويلها وترتيبها في سطر واحد!",
//         table: {
//           headers: ["دالة LINQ", "الوظيفة", "مثال"],
//           rows: [
//             ["Where", "تصفية العناصر التي تحقق شرطاً", "nums.Where(n => n > 50)"],
//             ["Select", "تحويل كل عنصر لشكل جديد", "nums.Select(n => n * 2)"],
//             ["OrderBy / OrderByDescending", "الترتيب تصاعدياً أو تنازلياً", "nums.OrderByDescending(n => n)"],
//             ["FirstOrDefault", "إرجاع أول عنصر مطابق أو القيمة الافتراضية", "nums.FirstOrDefault(n => n > 90)"],
//           ],
//         },
//       },
//     ],
//     playground: {
//       title: "تصفية وترتيب وتحويل درجات الطلاب بـ LINQ و Lambda",
//       code: `using System;
// using System.Linq;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     int[] scores = { 55, 92, 74, 98, 86, 49 };
//
//     var topScores = scores
//       .Where(s => s >= 80)
//       .OrderByDescending(s => s)
//       .ToArray();
//
//     var curved = topScores.Select(s => s + 2).ToArray();
//
//     Console.WriteLine("Top Scores (>=80): " + string.Join(", ", topScores));
//     Console.WriteLine("After +2 bonus: " + string.Join(", ", curved));
//     Console.WriteLine("Average of all: " + Math.Round(scores.Average(), 1));
//   }
// }`,
//       expectedOutput: "Top Scores (>=80): 98, 92, 86\nAfter +2 bonus: 100, 94, 88\nAverage of all: 75.7",
//     },
//     exercise: {
//       question: "أي دالة في LINQ تُستخدم لفلترة العناصر التي تحقق شرطاً معيناً؟",
//       options: ["Select()", "Where()", "FilterBy()", "Order()"],
//       correctIndex: 1,
//       explanation: "الدالة Where() ترشّح العناصر التي يُرجع فيها تعبير Lambda القيمة true، بينما Select() تحول شكل العناصر.",
//     },
//   },
//
//   // ==================== TRACK 6: HOW-TO COOKBOOK ====================
//   {
//     id: "howto-numbers",
//     trackId: "howtos",
//     titleAr: "أمثلة عملية: الأرقام والخوارزميات (How-To)",
//     titleEn: "C# How-To: Numbers & Algorithms",
//     summary: "أشهر المسائل العملية على الأرقام: تبديل متغيرين، فردي/زوجي، عكس رقم، الأعداد الأولية، فيبوناتشي، و GCD.",
//     readTimeMin: 6,
//     w3RefSlug: "cs_howtos.php",
//     sections: [
//       {
//         heading: "مكتبة حلول سريعة للأرقام والخوارزميات",
//         body: "اضغط على أي مثال بالأسفل لتحميله مباشرة في المحرر وتجربته وتعديله! كل هذه المسائل تأتي باستمرار في السكاشن والامتحانات العملية.",
//       },
//     ],
//     playground: {
//       title: "فحص العدد الأولي (Prime Number) وحساب فيبوناتشي (Fibonacci)",
//       code: `using System;
//
// class Program
// {
//   static bool IsPrime(int n)
//   {
//     if (n < 2) return false;
//     for (int i = 2; i * i <= n; i++)
//       if (n % i == 0) return false;
//     return true;
//   }
//
//   static void Main(string[] args)
//   {
//     Console.WriteLine("Is 29 prime? " + IsPrime(29));
//     Console.WriteLine("Is 21 prime? " + IsPrime(21));
//
//     // Fibonacci first 8 terms
//     int a = 0, b = 1;
//     Console.Write("Fibonacci: ");
//     for (int i = 0; i < 8; i++)
//     {
//       Console.Write(a + " ");
//       int next = a + b;
//       a = b;
//       b = next;
//     }
//   }
// }`,
//       expectedOutput: "Is 29 prime? True\nIs 21 prime? False\nFibonacci: 0 1 1 2 3 5 8 13 ",
//     },
//     extraExamples: [
//       {
//         title: "تبديل متغيرين (Swap Two Variables)",
//         code: `using System;
// class Program {
//   static void Main(string[] args) {
//     int a = 10, b = 25;
//     int temp = a;
//     a = b;
//     b = temp;
//     Console.WriteLine($"After swap: a = {a}, b = {b}");
//   }
// }`,
//         expectedOutput: "After swap: a = 25, b = 10",
//       },
//       {
//         title: "عكس رقم ومجموع خاناته (Reverse & Sum of Digits)",
//         code: `using System;
// class Program {
//   static void Main(string[] args) {
//     int num = 12345, rev = 0, sum = 0;
//     int temp = num;
//     while (temp > 0) {
//       int digit = temp % 10;
//       rev = rev * 10 + digit;
//       sum += digit;
//       temp = (int)(temp / 10);
//     }
//     Console.WriteLine($"Original: {num}, Reversed: {rev}, Sum of digits: {sum}");
//   }
// }`,
//         expectedOutput: "Original: 12345, Reversed: 54321, Sum of digits: 15",
//       },
//       {
//         title: "القاسم المشترك الأكبر (GCD - خوارزمية إقليدس)",
//         code: `using System;
// class Program {
//   static int GCD(int a, int b) {
//     while (b != 0) {
//       int t = b;
//       b = a % b;
//       a = t;
//     }
//     return a;
//   }
//   static void Main(string[] args) {
//     Console.WriteLine("GCD(48, 18) = " + GCD(48, 18));
//     Console.WriteLine("Celsius 30 to Fahrenheit = " + (30 * 9 / 5 + 32));
//   }
// }`,
//         expectedOutput: "GCD(48, 18) = 6\nCelsius 30 to Fahrenheit = 86",
//       },
//     ],
//     exercise: {
//       question: "لماذا نتوقف في فحص العدد الأولي (IsPrime) عند i * i <= n بدلاً من n - 1؟",
//       options: [
//         "لأن الأعداد الأولية دائماً أقل من 100",
//         "لأن أي عامل أكبر من الجذر التربيعي يقابله عامل أصغر منه، مما يسرّع الحل لـ O(√n)",
//         "لأن C# لا تسمح بـ i < n",
//         "لتجنب الأعداد الزوجية فقط",
//       ],
//       correctIndex: 1,
//       explanation: "إذا كان n = a × b فلا يمكن أن يكون كلا العاملين أكبر من √n، لذا يكفي الفحص حتى √n بزمن O(√n).",
//     },
//   },
//   {
//     id: "howto-strings-arrays",
//     trackId: "howtos",
//     titleAr: "أمثلة عملية: النصوص والمصفوفات (How-To)",
//     titleEn: "C# How-To: Strings & Arrays",
//     summary: "أشهر المسائل العملية على النصوص والمصفوفات: عكس نص، فحص Palindrome، عدّ الكلمات والحروف المتحركة، وإزالة التكرار.",
//     readTimeMin: 6,
//     w3RefSlug: "cs_howto_reverse_string.php",
//     sections: [
//       {
//         heading: "مسائل النصوص والمصفوفات الأكثر طلباً",
//         body: "جرّب كل مثال مباشرة في المحرر وعدّل النص أو المصفوفة لترى النتيجة فوراً.",
//       },
//     ],
//     playground: {
//       title: "عكس نص وفحص Palindrome وعدّ الكلمات",
//       code: `using System;
//
// class Program
// {
//   static string ReverseStr(string s)
//   {
//     string res = "";
//     for (int i = s.Length - 1; i >= 0; i--) res += s[i];
//     return res;
//   }
//
//   static void Main(string[] args)
//   {
//     string word = "level";
//     string rev = ReverseStr(word);
//     Console.WriteLine($"Word: {word}, Reversed: {rev}, Palindrome? {word == rev}");
//
//     string sentence = "Learn C# OOP with CIC Cloud";
//     string[] words = sentence.Split(' ');
//     Console.WriteLine("Word count: " + words.Length);
//   }
// }`,
//       expectedOutput: "Word: level, Reversed: level, Palindrome? True\nWord count: 6",
//     },
//     extraExamples: [
//       {
//         title: "عدّ الحروف المتحركة (Count Vowels)",
//         code: `using System;
// class Program {
//   static void Main(string[] args) {
//     string text = "Object Oriented Programming";
//     string vowels = "aeiouAEIOU";
//     int count = 0;
//     foreach (char c in text) {
//       if (vowels.Contains(c)) count++;
//     }
//     Console.WriteLine($"Vowels in '{text}': {count}");
//   }
// }`,
//         expectedOutput: "Vowels in 'Object Oriented Programming': 9",
//       },
//       {
//         title: "إزالة التكرار وإيجاد المتوسط والحدين (Arrays)",
//         code: `using System;
// using System.Linq;
// class Program {
//   static void Main(string[] args) {
//     int[] nums = { 4, 2, 7, 2, 9, 4, 7 };
//     var unique = nums.Distinct().ToArray();
//     Array.Sort(unique);
//     Console.WriteLine("Unique sorted: " + string.Join(", ", unique));
//     Console.WriteLine($"Min={unique.Min()}, Max={unique.Max()}, Avg={unique.Average()}");
//   }
// }`,
//         expectedOutput: "Unique sorted: 2, 4, 7, 9\nMin=2, Max=9, Avg=5.5",
//       },
//     ],
//     exercise: {
//       question: "ما ناتج \"One Two Three\".Split(' ').Length في C#؟",
//       options: ["13", "3", "2", "11"],
//       correctIndex: 1,
//       explanation: "تقسم Split(' ') الجملة إلى مصفوفة من 3 كلمات {\"One\", \"Two\", \"Three\"} فيكون طولها 3.",
//     },
//   },
// ];
//
// // ==================== COMPREHENSIVE 25-QUESTION FINAL C# & OOP EXAM ====================
// export const CSHARP_FINAL_QUIZ: CSharpQuizItem[] = [
//   {
//     id: 1,
//     topic: "Syntax",
//     question: "ما هي الطريقة الصحيحة لطباعة \"Hello CIC\" مع سطر جديد في C#؟",
//     options: [
//       "System.out.println(\"Hello CIC\");",
//       "Console.WriteLine(\"Hello CIC\");",
//       "print(\"Hello CIC\")",
//       "cout << \"Hello CIC\";",
//     ],
//     correctIndex: 1,
//     explanation: "في C# نستخدم Console.WriteLine() من نطاق System للطباعة مع سطر جديد.",
//   },
//   {
//     id: 2,
//     topic: "Data Types",
//     question: "أي من التالي يمثل تعريفاً صحيحاً لمتغير من نوع double في C#؟",
//     options: ["double x = \"5.5\";", "double x = 5.99D;", "int x = 5.99;", "float x = 5.99;"],
//     correctIndex: 1,
//     explanation: "الأرقام العشرية في C# تكون double افتراضياً (ويمكن إلحاق D اختيارياً)، بينما float تتطلب F.",
//   },
//   {
//     id: 3,
//     topic: "Type Casting",
//     question: "ما ناتج الكود: double d = 9.95; int x = (int)d; Console.WriteLine(x);",
//     options: ["10", "9", "9.95", "خطأ ترجمة"],
//     correctIndex: 1,
//     explanation: "التحويل الصريح (int) يقطع الجزء العشري دون تقريب فينتج 9.",
//   },
//   {
//     id: 4,
//     topic: "Strings",
//     question: "ما الصيغة الصحيحة لـ String Interpolation في C#؟",
//     options: ["\"Hello {name}\"", "$\"Hello {name}\"", "@\"Hello {name}\"", "#\"Hello {name}\""],
//     correctIndex: 1,
//     explanation: "إضافة الرمز $ قبل علامة التنصيص يفعّل String Interpolation لإدراج المتغيرات داخل { }.",
//   },
//   {
//     id: 5,
//     topic: "Strings",
//     question: "لماذا يُفضَّل StringBuilder عند تعديل نص داخل حلقة من 10,000 دورة؟",
//     options: [
//       "لأن string غير قابل للتغيير (Immutable) فكل دمج ينشئ كائناً جديداً في الذاكرة",
//       "لأن StringBuilder يحفظ النص في قاعدة البيانات",
//       "لأن + لا تعمل مع string",
//       "لا يوجد فرق في الأداء",
//     ],
//     correctIndex: 0,
//     explanation: "StringBuilder قابل للتعديل (Mutable) ويعدل في نفس الـ Buffer بدون إنشاء آلاف النسخ المؤقتة.",
//   },
//   {
//     id: 6,
//     topic: "Operators",
//     question: "ما قيمة التعبير: 10 + 20 / 5 * 2 في C#؟",
//     options: ["12", "18", "3", "14"],
//     correctIndex: 1,
//     explanation: "القسمة والضرب لهما نفس الأولوية من اليسار لليمين: 20/5 = 4، ثم 4*2 = 8، ثم 10+8 = 18.",
//   },
//   {
//     id: 7,
//     topic: "Loops",
//     question: "أي حلقة تضمن تنفيذ الكود بداخلها مرة واحدة على الأقل حتى لو كان الشرط false؟",
//     options: ["for", "while", "do...while", "foreach"],
//     correctIndex: 2,
//     explanation: "حلقة do...while تنفذ الجسم أولاً ثم تفحص الشرط في النهاية.",
//   },
//   {
//     id: 8,
//     topic: "Arrays",
//     question: "كيف تحصل على عدد العناصر في مصفوفة أحادية البعد int[] arr؟",
//     options: ["arr.Count()", "arr.Length", "arr.Size", "len(arr)"],
//     correctIndex: 1,
//     explanation: "المصفوفات في C# توفر الخاصية Length لمعرفة عدد عناصرها.",
//   },
//   {
//     id: 9,
//     topic: "Methods",
//     question: "ما الفرق الأساسي بين ref و out عند تمرير متغير لدالة؟",
//     options: [
//       "ref يتطلب تهيئة المتغير قبل الاستدعاء، بينما out يتطلب تعيين قيمته داخل الدالة قبل الخروج",
//       "out يمرر بالقيمة و ref بالمرجع",
//       "ref يعمل مع string فقط",
//       "لا يوجد أي فرق بينهما",
//     ],
//     correctIndex: 0,
//     explanation: "في ref يجب أن تكون للمتغير قيمة قبل التمرير؛ وفي out يجب على الدالة إسناد قيمة له قبل أن تنتهي.",
//   },
//   {
//     id: 10,
//     topic: "Method Overloading",
//     question: "أي حالة تُعد Method Overloading صحيحاً في C#؟",
//     options: [
//       "دالتان بنفس الاسم والمعاملات لكن بنوع إرجاع مختلف فقط",
//       "دالتان بنفس الاسم لكن تختلفان في عدد أو نوع المعاملات",
//       "دالتان بأسماء مختلفة ونفس المعاملات",
//       "تعريف نفس الدالة مرتين داخل نفس الكلاس بنفس المعاملات",
//     ],
//     correctIndex: 1,
//     explanation: "الـ Overloading يعتمد على اختلاف عدد أو أنواع المعاملات لنفس اسم الدالة.",
//   },
//   {
//     id: 11,
//     topic: "OOP Basics",
//     question: "أي مبدأ من مبادئ OOP يركز على إخفاء البيانات الداخلية وحمايتها بـ private و Properties؟",
//     options: ["Inheritance", "Polymorphism", "Encapsulation", "Recursion"],
//     correctIndex: 2,
//     explanation: "التغليف (Encapsulation) يحمي حالة الكائن الداخلية ويكشف فقط بوابات آمنة للتحكم بها.",
//   },
//   {
//     id: 12,
//     topic: "Constructors",
//     question: "ما الذي يميز الـ Constructor عن الدوال العادية في C#؟",
//     options: [
//       "اسمه يطابق اسم الكلاس وليس له Return Type (ولا حتى void)",
//       "يجب أن يكون دائماً private",
//       "يجب أن يرجع bool",
//       "لا يمكن أن يأخذ معاملات",
//     ],
//     correctIndex: 0,
//     explanation: "الـ Constructor يحمل نفس اسم الكلاس تماماً ويُكتب بدون أي Return Type.",
//   },
//   {
//     id: 13,
//     topic: "Access Modifiers",
//     question: "ما هو محدد الوصول الذي يسمح بالوصول للعضو داخل الكلاس نفسه والكلاسات الموروثة منه فقط؟",
//     options: ["private", "public", "protected", "sealed"],
//     correctIndex: 2,
//     explanation: "protected يتيح الوصول داخل الكلاس الأب وجميع الكلاسات الابنة التي ترث منه.",
//   },
//   {
//     id: 14,
//     topic: "Properties",
//     question: "ما معنى كتابة public string Id { get; private set; } في C#؟",
//     options: [
//       "لا يمكن قراءة Id من خارج الكلاس",
//       "يمكن قراءة Id من أي مكان، لكن تعديلها مسموح داخل الكلاس نفسه فقط",
//       "Id متغير static",
//       "خطأ في الصيغة",
//     ],
//     correctIndex: 1,
//     explanation: "get عام للجميع، بينما private set يمنع أي كود خارجي من تغيير قيمة الخاصية.",
//   },
//   {
//     id: 15,
//     topic: "Static",
//     question: "إذا كان static int Count = 0; داخل كلاس User، وأنشأنا 5 كائنات من User، كم نسخة من Count توجد في الذاكرة؟",
//     options: ["5 نسخ", "نسخة واحدة مشتركة بين جميع الكائنات", "0 نسخ", "نسختان"],
//     correctIndex: 1,
//     explanation: "الحقل الـ static ينتمي للكلاس نفسه، فتوجد منه نسخة واحدة مشتركة بين جميع الكائنات.",
//   },
//   {
//     id: 16,
//     topic: "Inheritance",
//     question: "ما الرمز المستخدم للوراثة في C#؟",
//     options: ["extends", "inherits", ":", "->"],
//     correctIndex: 2,
//     explanation: "في C# نستخدم النقطتين (:) للوراثة من كلاس أو تطبيق Interface مثل class Dog : Animal.",
//   },
//   {
//     id: 17,
//     topic: "Inheritance",
//     question: "ما وظيفة الكلمة المفتاحية base في الكلاس الابن؟",
//     options: [
//       "منع الوراثة",
//       "استدعاء Constructor أو دالة من الكلاس الأب",
//       "حذف الكائن من الذاكرة",
//       "تحويل الكلاس إلى Interface",
//     ],
//     correctIndex: 1,
//     explanation: "base تشير للكلاس الأب وتُستخدم لتمرير معاملات لـ Constructor الأب أو استدعاء دواله.",
//   },
//   {
//     id: 18,
//     topic: "Polymorphism",
//     question: "إذا كان Animal a = new Cat(); وكانت MakeSound() معرّفة بـ virtual في Animal و override في Cat، أي دالة تُنفذ عند استدعاء a.MakeSound()؟",
//     options: [
//       "دالة Animal",
//       "دالة Cat",
//       "كلتا الدالتين معاً",
//       "يحدث خطأ ترجمة",
//     ],
//     correctIndex: 1,
//     explanation: "بفضل virtual و override (Dynamic Dispatch)، يحدد C# وقت التشغيل النوع الحقيقي للكائن (Cat) وينفذ دالته.",
//   },
//   {
//     id: 19,
//     topic: "Abstraction",
//     question: "أي عبارة صحيحة حول الـ Abstract Method؟",
//     options: [
//       "تحتوي على كود كامل بين { }",
//       "ليس لها جسم وتُعرَّف فقط داخل abstract class ويجب عمل override لها في الابن غير المجرد",
//       "يمكن تعريفها داخل أي كلاس عادي",
//       "يجب أن تكون private",
//     ],
//     correctIndex: 1,
//     explanation: "الدالة المجردة تحدد التوقيع فقط بدون تنفيذ، وتُلزم كل كلاس عادي يرث الكلاس المجرد بتنفيذها عبر override.",
//   },
//   {
//     id: 20,
//     topic: "Interfaces",
//     question: "كم عدد الـ Interfaces التي يمكن لكلاس واحد في C# أن يطبقها؟",
//     options: ["واحد فقط", "اثنان كحد أقصى", "أي عدد (بفصلها بفاصلة)", "صفر إذا ورث من كلاس"],
//     correctIndex: 2,
//     explanation: "الكلاس في C# يرث من كلاس واحد كحد أقصى لكنه يستطيع تطبيق أي عدد من الـ Interfaces.",
//   },
//   {
//     id: 21,
//     topic: "Structs vs Classes",
//     question: "عند تنفيذ: Point p1 = new Point(1, 2); Point p2 = p1; p2.X = 99; (حيث Point هو struct)، ما قيمة p1.X؟",
//     options: ["99", "1", "0", "null"],
//     correctIndex: 1,
//     explanation: "لأن struct من نوع Value Type، فالإسناد p2 = p1 ينشئ نسخة مستقلة، وتعديل p2 لا يغير p1.",
//   },
//   {
//     id: 22,
//     topic: "Exceptions",
//     question: "متى يتم تنفيذ بلوك catch في جملة try / catch؟",
//     options: [
//       "دائماً بعد try",
//       "فقط عندما يحدث استثناء (Exception) داخل بلوك try",
//       "قبل try",
//       "فقط عند استخدام finally",
//     ],
//     correctIndex: 1,
//     explanation: "لا يعمل بلوك catch إلا إذا وقع Exception مطابق داخل بلوك try.",
//   },
//   {
//     id: 23,
//     topic: "Collections",
//     question: "أي Collection نستخدم لتخزين بيانات فريدة مع منع أي تكرار تلقائياً؟",
//     options: ["List<T>", "HashSet<T>", "Queue<T>", "Stack<T>"],
//     correctIndex: 1,
//     explanation: "HashSet<T> لا يسمح بوجود عناصر مكررة ويتحقق من الوجود بسرعة O(1).",
//   },
//   {
//     id: 24,
//     topic: "Nullable",
//     question: "ما ناتج: int? x = null; int y = x ?? 10;",
//     options: ["null", "0", "10", "خطأ تشغيل"],
//     correctIndex: 2,
//     explanation: "معامل ?? يختار القيمة اليمنى (10) لأن المتغير الأيسر x يساوي null.",
//   },
//   {
//     id: 25,
//     topic: "LINQ",
//     question: "ما ناتج: new int[] { 2, 5, 8, 1 }.Where(n => n > 3).Count()؟",
//     options: ["4", "2", "13", "3"],
//     correctIndex: 1,
//     explanation: "العناصر الأكبر من 3 هي {5, 8} فقط، وعددها يساوي 2.",
//   },
// ];
//