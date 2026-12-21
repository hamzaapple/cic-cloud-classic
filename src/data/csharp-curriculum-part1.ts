// export interface CSharpCodeExample {
//   title: string;
//   description?: string;
//   code: string;
//   expectedOutput: string;
//   defaultStdin?: string;
//   usesInput?: boolean;
// }
//
// export interface CSharpTable {
//   headers: string[];
//   rows: string[][];
// }
//
// export interface CSharpSection {
//   heading: string;
//   body: string;
//   bullets?: string[];
//   code?: string;
//   table?: CSharpTable;
//   tip?: string;
// }
//
// export interface CSharpExercise {
//   question: string;
//   codeSnippet?: string;
//   options: string[];
//   correctIndex: number;
//   explanation: string;
// }
//
// export interface CSharpLesson {
//   id: string;
//   trackId: string;
//   titleAr: string;
//   titleEn: string;
//   summary: string;
//   readTimeMin: number;
//   w3RefSlug?: string;
//   sections: CSharpSection[];
//   playground: CSharpCodeExample;
//   extraExamples?: CSharpCodeExample[];
//   exercise: CSharpExercise;
// }
//
// export interface CSharpTrack {
//   id: string;
//   titleAr: string;
//   titleEn: string;
//   badge: string;
//   accent: string;
// }
//
// export interface CSharpQuizItem {
//   id: number;
//   topic: string;
//   question: string;
//   code?: string;
//   options: string[];
//   correctIndex: number;
//   explanation: string;
// }
//
// export const CSHARP_TRACKS: CSharpTrack[] = [
//   {
//     id: "basics",
//     titleAr: "أساسيات سي شارب",
//     titleEn: "C# Tutorial",
//     badge: "الأساسيات",
//     accent: "from-blue-500 to-cyan-500",
//   },
//   {
//     id: "methods",
//     titleAr: "الدوال والنطاق",
//     titleEn: "C# Methods",
//     badge: "الدوال",
//     accent: "from-violet-500 to-purple-500",
//   },
//   {
//     id: "oop",
//     titleAr: "البرمجة الشيئية (OOP)",
//     titleEn: "C# Classes & OOP",
//     badge: "منهج CS 210",
//     accent: "from-emerald-500 to-teal-500",
//   },
//   {
//     id: "collections",
//     titleAr: "الأخطاء وهياكل البيانات",
//     titleEn: "Errors & Data Structures",
//     badge: "هياكل البيانات",
//     accent: "from-amber-500 to-orange-500",
//   },
//   {
//     id: "advanced",
//     titleAr: "موضوعات متقدمة",
//     titleEn: "C# Advanced",
//     badge: "متقدم",
//     accent: "from-rose-500 to-pink-500",
//   },
//   {
//     id: "howtos",
//     titleAr: "أمثلة وحل مشكلات",
//     titleEn: "C# How-To Cookbook",
//     badge: "تطبيق عملي",
//     accent: "from-indigo-500 to-sky-500",
//   },
// ];
//
// export const CSHARP_LESSONS_PART1: CSharpLesson[] = [
//   // ==================== TRACK 1: BASICS ====================
//   {
//     id: "intro",
//     trackId: "basics",
//     titleAr: "مقدمة عن C# و .NET",
//     titleEn: "C# Home & Intro",
//     summary: "تعرف على لغة C# من مايكروسوفت، استخداماتها، ولماذا ندرسها في مقرر البرمجة الشيئية (CS 210).",
//     readTimeMin: 3,
//     w3RefSlug: "cs_intro.php",
//     sections: [
//       {
//         heading: "ما هي لغة C# (سي شارب)؟",
//         body: "لغة C# هي لغة برمجة حديثة وعالية المستوى وموجهة للكائنات (Object-Oriented) طورتها شركة Microsoft وتعمل على منصة .NET. تتميز C# بأنها قريبة جداً في قواعدها من C++ و Java مما يجعل الانتقال بينها سهلاً للغاية.",
//         bullets: [
//           "تطوير تطبيقات الويب الخلفية والـ APIs باستخدام ASP.NET Core",
//           "تطوير الألعاب (محرك Unity يعتمد أساساً على C#)",
//           "تطوير تطبيقات سطح المكتب (WPF, WinForms) والموبايل (.NET MAUI)",
//           "مثالية لتعلم البرمجة الشيئية (OOP) وهياكل البيانات بفضل نظام الأنواع الصارم (Strongly Typed)",
//         ],
//         tip: "في منهج CS 210 في CIC، كل مفاهيم الـ OOP (Encapsulation, Inheritance, Polymorphism, Abstraction) يتم تطبيقها عملياً بلغة C#!",
//       },
//       {
//         heading: "أول برنامج لك بلغة C#",
//         body: "جرّب تشغيل أول برنامج يطبع رسالة ترحيب باستخدام الدالة Console.WriteLine — يمكنك تعديل النص داخل علامتي التنصيص والضغط على «تشغيل الكود» فوراً!",
//       },
//     ],
//     playground: {
//       title: "أول برنامج C# مع CIC",
//       code: `using System;
//
// namespace HelloCIC
// {
//   class Program
//   {
//     static void Main(string[] args)
//     {
//       Console.WriteLine("Hello World!");
//       Console.WriteLine("Welcome to Learn C# with CIC!");
//     }
//   }
// }`,
//       expectedOutput: "Hello World!\nWelcome to Learn C# with CIC!",
//     },
//     exercise: {
//       question: "أي شركة طوّرت لغة C# وتدير منصة .NET؟",
//       options: ["Oracle", "Microsoft", "Google", "Apple"],
//       correctIndex: 1,
//       explanation: "لغة C# طورتها شركة Microsoft عام 2000 كجزء أساسي من منصة .NET.",
//     },
//   },
//   {
//     id: "syntax",
//     trackId: "basics",
//     titleAr: "بنية البرنامج والجمل البرمجية",
//     titleEn: "C# Syntax & Statements",
//     summary: "افهم كل سطر في برنامج C#: using System، namespace، class، ودالة Main ونقطة البداية.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_syntax.php",
//     sections: [
//       {
//         heading: "تشريح برنامج C#",
//         body: "كل برنامج C# قياسي يتكون من مجموعة مكونات أساسية منظمة داخل أقواس معقوفة { }:",
//         table: {
//           headers: ["الجزء", "الوظيفة"],
//           rows: [
//             ["using System;", "يسمح لنا باستخدام كلاسات مكتبة System الجاهزة مثل Console و Math."],
//             ["namespace Name", "حاوية منطقية لتنظيم الكلاسات ومنع تعارض الأسماء."],
//             ["class Program", "حاوية البيانات والدوال؛ كل كود C# يعمل داخل Class."],
//             ["static void Main(string[] args)", "نقطة البداية (Entry Point) التي يبدأ عندها تنفيذ البرنامج."],
//             ["; (Semicolon)", "كل جملة برمجية (Statement) في C# يجب أن تنتهي بفاصلة منقوطة."],
//           ],
//         },
//         tip: "لغة C# حساسة لحالة الأحرف (Case-Sensitive): المتغير myVar يختلف تماماً عن MyVar، و Console.WriteLine تبدأ بحروف كبيرة.",
//       },
//     ],
//     playground: {
//       title: "تجربة الجمل المتتابعة (Statements)",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Console.WriteLine("Step 1: Start");
//     Console.WriteLine("Step 2: Process");
//     Console.WriteLine("Step 3: Finish");
//   }
// }`,
//       expectedOutput: "Step 1: Start\nStep 2: Process\nStep 3: Finish",
//     },
//     exercise: {
//       question: "ما هي الدالة التي يبدأ منها تنفيذ أي برنامج C# تقليدي؟",
//       options: ["Start()", "Init()", "Main()", "Run()"],
//       correctIndex: 2,
//       explanation: "الدالة Main() هي نقطة الدخول (Entry Point) التي يبدأ منها تشغيل برنامج C#.",
//     },
//   },
//   {
//     id: "output",
//     trackId: "basics",
//     titleAr: "الطباعة والإخراج (Output)",
//     titleEn: "C# Output (WriteLine & Write)",
//     summary: "الفرق بين Console.WriteLine و Console.Write وطباعة النصوص والعمليات الحسابية.",
//     readTimeMin: 3,
//     w3RefSlug: "cs_output.php",
//     sections: [
//       {
//         heading: "Console.WriteLine مقابل Console.Write",
//         body: "تُستخدم WriteLine لطباعة القيمة ثم النزول لسطر جديد تلقائياً، بينما تطبع Write القيمة وتُبقي المؤشر على نفس السطر.",
//         bullets: [
//           "النصوص توضع دائماً داخل علامتي تنصيص مزدوجة \"...\"",
//           "الأرقام والعمليات الحسابية مثل 3 + 3 تُكتب بدون علامات تنصيص ليتم حسابها",
//         ],
//       },
//     ],
//     playground: {
//       title: "الفرق بين WriteLine و Write وطباعة الأرقام",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Console.Write("CIC ");
//     Console.Write("Cloud - ");
//     Console.WriteLine("CS 210");
//     Console.WriteLine(3 + 3);
//     Console.WriteLine(10 * 5);
//   }
// }`,
//       expectedOutput: "CIC Cloud - CS 210\n6\n50",
//     },
//     exercise: {
//       question: "ماذا يطبع الكود التالي؟ Console.Write(\"Hi \"); Console.Write(\"C#\");",
//       options: ["Hi ثم سطر جديد ثم C#", "Hi C# على نفس السطر", "خطأ برمجي", "لا يطبع شيئاً"],
//       correctIndex: 1,
//       explanation: "الدالة Console.Write لا تضيف سطراً جديداً بعد الطباعة، لذلك تُطبع الكلمتان متجاورتين: Hi C#.",
//     },
//   },
//   {
//     id: "comments",
//     trackId: "basics",
//     titleAr: "التعليقات (Comments)",
//     titleEn: "C# Comments",
//     summary: "توثيق الكود وتجاهل أسطر مؤقتاً باستخدام تعليقات السطر الواحد والمتعددة الأسطر.",
//     readTimeMin: 2,
//     w3RefSlug: "cs_comments.php",
//     sections: [
//       {
//         heading: "أنواع التعليقات في C#",
//         body: "يتجاهل المترجم (Compiler) التعليقات تماماً عند التشغيل، وتُستخدم لشرح الكود أو تعطيل أجزاء أثناء التجربة.",
//         table: {
//           headers: ["النوع", "الرمز", "الاستخدام"],
//           rows: [
//             ["تعليق سطر واحد", "// نص التعليق", "ملاحظات سريعة في سطر واحد أو نهاية السطر"],
//             ["تعليق متعدد الأسطر", "/* ... */", "شرح فقرة كاملة أو تعطيل عدة أسطر كود"],
//             ["تعليق XML للتوثيق", "/// <summary>", "توثيق الكلاسات والدوال ليظهر في IntelliSense"],
//           ],
//         },
//       },
//     ],
//     playground: {
//       title: "تجربة التعليقات في C#",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     // This is a single-line comment
//     Console.WriteLine("Comments are ignored by C#!");
//
//     /* Multi-line comment:
//        This line will NOT run:
//        Console.WriteLine("Hidden");
//     */
//     Console.WriteLine("Only active lines execute.");
//   }
// }`,
//       expectedOutput: "Comments are ignored by C#!\nOnly active lines execute.",
//     },
//     exercise: {
//       question: "أي رمز يُستخدم لكتابة تعليق من سطر واحد في C#؟",
//       options: ["# comment", "<!-- comment -->", "// comment", "-- comment"],
//       correctIndex: 2,
//       explanation: "يُستخدم الرمز // للتعليق ذي السطر الواحد و /* ... */ للتعليق متعدد الأسطر.",
//     },
//   },
//   {
//     id: "variables",
//     trackId: "basics",
//     titleAr: "المتغيرات والثوابت (Variables & Constants)",
//     titleEn: "C# Variables & Constants",
//     summary: "تعريف المتغيرات، الثوابت const، تعريف عدة متغيرات في سطر واحد، وقواعد التسمية Identifiers.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_variables.php",
//     sections: [
//       {
//         heading: "تعريف المتغيرات والثوابت",
//         body: "المتغير هو حاوية لتخزين قيمة في الذاكرة. في C# يجب تحديد النوع قبل اسم المتغير: type variableName = value;",
//         bullets: [
//           "const: تجعل القيمة ثابتة لا يمكن تغييرها لاحقاً (مثل const double PI = 3.14159;)",
//           "يمكن تعريف عدة متغيرات من نفس النوع بفاصلة: int x = 5, y = 6, z = 50;",
//           "قواعد Identifiers: يبدأ بحرف أو _، لا يحتوي مسافات، ولا يكون كلمة محجوزة مثل int أو class.",
//         ],
//         tip: "الأسماء الوصفية الواضحة مثل studentAge أو minutesPerHour أفضل دائماً من أسماء غامضة مثل x أو m.",
//       },
//     ],
//     playground: {
//       title: "المتغيرات والثوابت ومثال حساب مساحة مستطيل",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     string studentName = "Ahmed";
//     const int maxGrade = 100;
//     int length = 6, width = 4;
//     int area = length * width;
//
//     Console.WriteLine("Student: " + studentName);
//     Console.WriteLine("Max Grade: " + maxGrade);
//     Console.WriteLine("Rectangle Area: " + area);
//   }
// }`,
//       expectedOutput: "Student: Ahmed\nMax Grade: 100\nRectangle Area: 24",
//     },
//     exercise: {
//       question: "أي كلمة مفتاحية تمنع تعديل قيمة متغير بعد تعريفه؟",
//       options: ["fixed", "const", "immutable", "final"],
//       correctIndex: 1,
//       explanation: "في C# نستخدم const لتعريف ثابت لا يمكن تغيير قيمته طوال البرنامج.",
//     },
//   },
//   {
//     id: "data-types",
//     trackId: "basics",
//     titleAr: "أنواع البيانات وكلمة var",
//     titleEn: "C# Data Types & var",
//     summary: "الأنواع الأساسية في C# وأحجامها في الذاكرة (int, long, float, double, bool, char, string) واستخدام var.",
//     readTimeMin: 5,
//     w3RefSlug: "cs_data_types.php",
//     sections: [
//       {
//         heading: "أنواع البيانات الأساسية (Built-in Types)",
//         body: "كل متغير في C# له نوع بيانات محدد يحدد حجم الذاكرة والقيم المسموح بتخزينها:",
//         table: {
//           headers: ["النوع", "الحجم", "الوصف والمثال"],
//           rows: [
//             ["int", "4 bytes", "أعداد صحيحة: int x = 100000;"],
//             ["long", "8 bytes", "أعداد صحيحة كبيرة جداً (تنتهي بـ L): long n = 15000000000L;"],
//             ["float", "4 bytes", "كسور بدقة 6–7 أرقام (تنتهي بـ F): float f = 5.75F;"],
//             ["double", "8 bytes", "كسور بدقة 15 رقماً (الافتراضي للكسور): double d = 19.99D;"],
//             ["bool", "1 bit/byte", "قيمة منطقية: true أو false"],
//             ["char", "2 bytes", "حرف واحد فقط داخل علامتي تنصيص مفردة: char g = 'A';"],
//             ["string", "2 bytes/char", "سلسلة نصية داخل تنصيص مزدوج: string s = \"CIC\";"],
//           ],
//         },
//       },
//       {
//         heading: "الكلمة المفتاحية var",
//         body: "يمكن استخدام var ليقوم المترجم باستنتاج النوع تلقائياً وقت الترجمة (Compile-Time) بناءً على القيمة المسندة، ويجب إسناد قيمة عند التعريف فوراً.",
//         tip: "النوع الذي يستنتجه var يظل ثابتاً لا يتغير لاحقاً! إذا كتبت var x = 5; يصبح x من نوع int ولا يمكنك إسناد نص إليه لاحقاً.",
//       },
//     ],
//     playground: {
//       title: "استعراض أنواع البيانات و var",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     int myNum = 5;
//     double myDouble = 5.99D;
//     char myLetter = 'A';
//     bool isPassing = true;
//     string course = "CS 210 OOP";
//     var itemsCount = 42;
//
//     Console.WriteLine($"Int: {myNum}, Double: {myDouble}");
//     Console.WriteLine($"Grade: {myLetter}, Passing: {isPassing}");
//     Console.WriteLine($"Course: {course}, Var count: {itemsCount}");
//   }
// }`,
//       expectedOutput: "Int: 5, Double: 5.99\nGrade: A, Passing: True\nCourse: CS 210 OOP, Var count: 42",
//     },
//     exercise: {
//       question: "أي نوع بيانات هو الأنسب لتخزين حرف واحد مثل 'B' في C#؟",
//       options: ["string", "char", "letter", "byte"],
//       correctIndex: 1,
//       explanation: "النوع char يخزن حرفاً واحداً فقط بين علامتي تنصيص مفردتين مثل 'B'.",
//     },
//   },
//   {
//     id: "type-casting",
//     trackId: "basics",
//     titleAr: "تحويل الأنواع (Type Casting)",
//     titleEn: "C# Type Casting",
//     summary: "التحويل الضمني Implicit، التحويل الصريح Explicit، ودوال Convert.ToInt32 / ToDouble / ToString.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_type_casting.php",
//     sections: [
//       {
//         heading: "نوعا التحويل في C#",
//         body: "نحتاج لتحويل قيمة من نوع بيانات إلى نوع آخر بطريقتين أساسيتين:",
//         bullets: [
//           "Implicit Casting (تلقائي): من نوع أصغر إلى أكبر بدون فقدان بيانات: char -> int -> long -> float -> double",
//           "Explicit Casting (يدوي): من نوع أكبر إلى أصغر بوضع النوع بين قوسين: int x = (int)9.78; (يُحذف الجزء العشري ليصبح 9)",
//           "طرق Convert الجاهزة: Convert.ToString()، Convert.ToDouble()، Convert.ToInt32()، Convert.ToBoolean()",
//         ],
//         tip: "الفرق المهم في الامتحان: (int)9.78 يحذف الكسر ويعطي 9، بينما Convert.ToInt32(9.78) يقرّب العدد لأقرب صحيح فيعطي 10!",
//       },
//     ],
//     playground: {
//       title: "التحويل الضمني والصريح ودوال Convert",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     // Implicit casting: int -> double
//     int myInt = 9;
//     double myDouble = myInt;
//     Console.WriteLine("Implicit double: " + myDouble);
//
//     // Explicit casting: double -> int
//     double pi = 9.78;
//     int truncated = (int)pi;
//     Console.WriteLine("Explicit (int)9.78: " + truncated);
//
//     // Convert methods
//     string numText = "250";
//     int parsed = Convert.ToInt32(numText);
//     Console.WriteLine("Parsed + 50 = " + (parsed + 50));
//   }
// }`,
//       expectedOutput: "Implicit double: 9\nExplicit (int)9.78: 9\nParsed + 50 = 300",
//     },
//     exercise: {
//       question: "ما قيمة x بعد تنفيذ: double d = 7.9; int x = (int)d;",
//       options: ["8", "7", "7.9", "خطأ ترجمة"],
//       correctIndex: 1,
//       explanation: "التحويل الصريح (int) يقطع الجزء العشري (Truncation) دون تقريب، فتكون النتيجة 7.",
//     },
//   },
//   {
//     id: "user-input",
//     trackId: "basics",
//     titleAr: "استقبال مدخلات المستخدم (User Input)",
//     titleEn: "C# User Input",
//     summary: "قراءة النصوص والأرقام من المستخدم باستخدام Console.ReadLine() وتحويلها بـ Convert.ToInt32.",
//     readTimeMin: 3,
//     w3RefSlug: "cs_user_input.php",
//     sections: [
//       {
//         heading: "كيف تقرأ مدخلات من لوحة المفاتيح؟",
//         body: "تعيد الدالة Console.ReadLine() دائماً قيمة نصية من نوع string. لذلك لقراءة رقم من المستخدم يجب تحويل النص باستخدام Convert.ToInt32() أو int.Parse().",
//         tip: "في المختبر بالأسفل يمكنك كتابة قيم الإدخال (كل إدخال في سطر) في خانة «المدخلات (Input)» ثم تشغيل الكود!",
//       },
//     ],
//     playground: {
//       title: "قراءة الاسم والعمر من المستخدم",
//       usesInput: true,
//       defaultStdin: "Hamza\n20",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Console.WriteLine("Enter your name:");
//     string userName = Console.ReadLine();
//
//     Console.WriteLine("Enter your age:");
//     int age = Convert.ToInt32(Console.ReadLine());
//
//     Console.WriteLine($"Hello {userName}! Next year you will be {age + 1}.");
//   }
// }`,
//       expectedOutput: "Enter your name:\nEnter your age:\nHello Hamza! Next year you will be 21.",
//     },
//     exercise: {
//       question: "ما هو نوع البيانات الذي ترجعه Console.ReadLine() دائماً؟",
//       options: ["int", "object", "string", "char"],
//       correctIndex: 2,
//       explanation: "Console.ReadLine() تُرجع دائماً string، ويجب تحويلها صراحةً إذا أردت التعامل معها كرقم.",
//     },
//   },
//   {
//     id: "operators",
//     trackId: "basics",
//     titleAr: "المعاملات وأولوية العمليات",
//     titleEn: "C# Operators & Precedence",
//     summary: "المعاملات الحسابية، الإسناد المركب، المقارنة، المعاملات المنطقية (&&, ||, !)، وأولوية التنفيذ.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_operators.php",
//     sections: [
//       {
//         heading: "أهم مجموعات المعاملات",
//         body: "تُستخدم المعاملات لتنفيذ العمليات على المتغيرات والقيم:",
//         table: {
//           headers: ["المجموعة", "الرموز", "مثال"],
//           rows: [
//             ["حسابية (Arithmetic)", "+ - * / % ++ --", "10 % 3 تعطي باقي القسمة 1"],
//             ["إسناد (Assignment)", "= += -= *= /= %=", "x += 5 تعادل x = x + 5"],
//             ["مقارنة (Comparison)", "== != > < >= <=", "5 == 5 تعطي True"],
//             ["منطقية (Logical)", "&& (AND)  || (OR)  ! (NOT)", "x > 3 && x < 10"],
//           ],
//         },
//         tip: "أولوية العمليات: الأقواس () أولاً، ثم الضرب والقسمة وباقي القسمة (* / %)، ثم الجمع والطرح (+ -)، ثم المقارنة، ثم &&، ثم ||.",
//       },
//     ],
//     playground: {
//       title: "المعاملات وأولوية العمليات",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     int a = 10, b = 3;
//     Console.WriteLine($"Remainder (10 % 3): {a % b}");
//     Console.WriteLine($"Precedence (2 + 3 * 4): {2 + 3 * 4}");
//     Console.WriteLine($"With parens ((2 + 3) * 4): {(2 + 3) * 4}");
//
//     int score = 85;
//     Console.WriteLine($"Passed with honor? {score >= 85 && score <= 100}");
//   }
// }`,
//       expectedOutput: "Remainder (10 % 3): 1\nPrecedence (2 + 3 * 4): 14\nWith parens ((2 + 3) * 4): 20\nPassed with honor? True",
//     },
//     exercise: {
//       question: "ما ناتج التعبير 17 % 5 في C#؟",
//       options: ["3", "2", "3.4", "0"],
//       correctIndex: 1,
//       explanation: "معامل باقي القسمة % يحسب المتبقي من قسمة 17 على 5 (وهو 2 لأن 5 × 3 = 15 والباقي 2).",
//     },
//   },
//   {
//     id: "math",
//     trackId: "basics",
//     titleAr: "الدوال الرياضية (C# Math)",
//     titleEn: "C# Math",
//     summary: "استخدام كلاس Math الجاهز لإيجاد الأكبر والأصغر والجذر التربيعي والقيمة المطلقة والتقريب والأس.",
//     readTimeMin: 3,
//     w3RefSlug: "cs_math.php",
//     sections: [
//       {
//         heading: "أشهر دوال كلاس Math",
//         body: "يوفّر كلاس System.Math مجموعة دوال ثابتة (Static) لإجراء العمليات الرياضية بدقة وسرعة:",
//         table: {
//           headers: ["الدالة", "الوظيفة"],
//           rows: [
//             ["Math.Max(x, y)", "ترجع القيمة الأكبر بين رقمين"],
//             ["Math.Min(x, y)", "ترجع القيمة الأصغر بين رقمين"],
//             ["Math.Sqrt(x)", "الجذر التربيعي للرقم x"],
//             ["Math.Abs(x)", "القيمة المطلقة (الموجبة) للرقم x"],
//             ["Math.Round(x)", "تقريب الرقم لأقرب عدد صحيح"],
//             ["Math.Pow(x, y)", "رفع x للقوة y (الأس)"],
//           ],
//         },
//       },
//     ],
//     playground: {
//       title: "تطبيق دوال كلاس Math",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     Console.WriteLine("Max(5, 10) = " + Math.Max(5, 10));
//     Console.WriteLine("Min(5, 10) = " + Math.Min(5, 10));
//     Console.WriteLine("Sqrt(64) = " + Math.Sqrt(64));
//     Console.WriteLine("Abs(-4.7) = " + Math.Abs(-4.7));
//     Console.WriteLine("Round(9.99) = " + Math.Round(9.99));
//     Console.WriteLine("Pow(2, 8) = " + Math.Pow(2, 8));
//   }
// }`,
//       expectedOutput: "Max(5, 10) = 10\nMin(5, 10) = 5\nSqrt(64) = 8\nAbs(-4.7) = 4.7\nRound(9.99) = 10\nPow(2, 8) = 256",
//     },
//     exercise: {
//       question: "أي دالة تحسب الجذر التربيعي في C#؟",
//       options: ["Math.Root(64)", "Math.Sqr(64)", "Math.Sqrt(64)", "Math.Power(64)"],
//       correctIndex: 2,
//       explanation: "Math.Sqrt(x) هي الدالة القياسية لحساب الجذر التربيعي وتُرجع قيمة من نوع double.",
//     },
//   },
//   {
//     id: "strings",
//     trackId: "basics",
//     titleAr: "النصوص و StringBuilder",
//     titleEn: "C# Strings & StringBuilder",
//     summary: "التعامل مع النصوص، الدمج، String Interpolation ($\"...\")، الوصول للحروف، دوال النصوص، و StringBuilder للأداء.",
//     readTimeMin: 5,
//     w3RefSlug: "cs_strings.php",
//     sections: [
//       {
//         heading: "خصائص ودوال النصوص الأساسية",
//         body: "النص في C# هو كائن (Object) من النوع string يحتوي على خصائص ودوال قوية جداً:",
//         bullets: [
//           "الطول: txt.Length — تحويل الحالة: txt.ToUpper() و txt.ToLower()",
//           "String Interpolation (الأفضل والأوضح): $\"Hello {firstName} {lastName}!\"",
//           "الوصول لحرف بالفهرس (يبدأ من 0): txt[0] — البحث: txt.IndexOf(\"C\") و txt.Contains(\"CIC\")",
//           "القص والاستبدال: txt.Substring(start, len) و txt.Replace(\"old\", \"new\")",
//           "أحرف الهروب (Escape Characters): \\n سطر جديد، \\t مسافة جدولة، \\\" علامة تنصيص، \\\\ شرطة مائلة",
//         ],
//       },
//       {
//         heading: "متى نستخدم StringBuilder؟",
//         body: "النصوص string في C# غير قابلة للتغيير (Immutable)؛ أي أن كل عملية دمج (+) داخل حلقة تنشئ نصاً جديداً في الذاكرة. عند بناء نصوص طويلة داخل Loops نستخدم StringBuilder من System.Text لأداء أعلى بكثير.",
//       },
//     ],
//     playground: {
//       title: "عمليات النصوص و StringBuilder",
//       code: `using System;
// using System.Text;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     string title = "Learn C# with CIC";
//     Console.WriteLine("Length: " + title.Length);
//     Console.WriteLine("Upper: " + title.ToUpper());
//     Console.WriteLine("First char: " + title[0]);
//     Console.WriteLine("Index of C#: " + title.IndexOf("C#"));
//     Console.WriteLine("Slice: " + title.Substring(6, 2));
//
//     StringBuilder sb = new StringBuilder("C# ");
//     sb.Append("is ");
//     sb.Append("fast & clean!");
//     Console.WriteLine(sb.ToString());
//   }
// }`,
//       expectedOutput: "Length: 17\nUpper: LEARN C# WITH CIC\nFirst char: L\nIndex of C#: 6\nSlice: C#\nC# is fast & clean!",
//     },
//     exercise: {
//       question: "لماذا نفضل StringBuilder عند دمج النصوص داخل حلقة تكرارية كبيرة؟",
//       options: [
//         "لأن string لا يدعم العربية",
//         "لأن string غير قابل للتعديل (Immutable) فكل دمج يحجز ذاكرة جديدة",
//         "لأن StringBuilder لا يحتاج using",
//         "لا يوجد أي فرق في الأداء",
//       ],
//       correctIndex: 1,
//       explanation: "النصوص العادية Immutable؛ كل عملية + تنشئ كائن string جديد في الذاكرة، أما StringBuilder فيعدل في نفس المخزن المؤقت (Buffer).",
//     },
//   },
//   {
//     id: "booleans",
//     trackId: "basics",
//     titleAr: "القيم المنطقية (Booleans)",
//     titleEn: "C# Booleans",
//     summary: "استخدام النوع bool (true / false) وبناء التعبيرات المنطقية للتحكم في قرارات البرنامج.",
//     readTimeMin: 2,
//     w3RefSlug: "cs_booleans.php",
//     sections: [
//       {
//         heading: "القيم والتعبيرات المنطقية",
//         body: "النوع bool يأخذ قيمتين فقط: true أو false، وهو الأساس الذي تُبنى عليه كل الشروط والحلقات في البرمجة.",
//       },
//     ],
//     playground: {
//       title: "التعبيرات المنطقية في مثال واقعي (سن التصويت)",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     int myAge = 20;
//     int votingAge = 18;
//     bool canVote = myAge >= votingAge;
//
//     Console.WriteLine("Can vote? " + canVote);
//     Console.WriteLine("10 > 9: " + (10 > 9));
//     Console.WriteLine("10 == 15: " + (10 == 15));
//   }
// }`,
//       expectedOutput: "Can vote? True\n10 > 9: True\n10 == 15: False",
//     },
//     exercise: {
//       question: "ما القيمة الافتراضية لمتغير من نوع bool داخل كلاس في C# إذا لم تُسند له قيمة؟",
//       options: ["true", "false", "null", "0"],
//       correctIndex: 1,
//       explanation: "القيمة الافتراضية (Default Value) لأي حقل من نوع bool هي false.",
//     },
//   },
//   {
//     id: "conditions",
//     trackId: "basics",
//     titleAr: "الجمل الشرطية (If...Else & Ternary)",
//     titleEn: "C# If...Else & Short-Hand",
//     summary: "اتخاذ القرارات باستخدام if و else if و else والشروط المتداخلة والمعامل الثلاثي المختصر (? :).",
//     readTimeMin: 4,
//     w3RefSlug: "cs_conditions.php",
//     sections: [
//       {
//         heading: "تفرع التنفيذ بالشروط",
//         body: "تسمح لك if و else if و else بتنفيذ كود مختلف حسب تحقق الشرط، كما يمكنك اختصار شرط بسيط في سطر واحد بالمعامل الثلاثي Ternary Operator:",
//         code: `string result = (score >= 50) ? "Pass" : "Fail";`,
//         tip: "الترتيب في else if مهم جداً! ابدأ دائماً بالشرط الأعلى (مثل >= 90 ثم >= 80) حتى لا يلتقط الشرط الأقل الدرجات العالية.",
//       },
//     ],
//     playground: {
//       title: "حساب التقدير الجامعي باستخدام if / else if و Ternary",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     int grade = 87;
//
//     if (grade >= 90)
//     {
//       Console.WriteLine("Grade: A (Excellent)");
//     }
//     else if (grade >= 80)
//     {
//       Console.WriteLine("Grade: B (Very Good)");
//     }
//     else if (grade >= 60)
//     {
//       Console.WriteLine("Grade: C (Good)");
//     }
//     else
//     {
//       Console.WriteLine("Grade: F (Try Again)");
//     }
//
//     string status = (grade >= 60) ? "Passed!" : "Failed";
//     Console.WriteLine("Status: " + status);
//   }
// }`,
//       expectedOutput: "Grade: B (Very Good)\nStatus: Passed!",
//     },
//     exercise: {
//       question: "ما ناتج: int x = 7; string r = (x % 2 == 0) ? \"Even\" : \"Odd\";",
//       options: ["Even", "Odd", "true", "7"],
//       correctIndex: 1,
//       explanation: "لأن باقي قسمة 7 على 2 يساوي 1 (وليس 0)، يتحقق الفرع الثاني بعد النقطتين وهو \"Odd\".",
//     },
//   },
//   {
//     id: "switch",
//     trackId: "basics",
//     titleAr: "جملة Switch",
//     titleEn: "C# Switch",
//     summary: "اختيار مسار واحد من بين عدة حالات محددة بوضوح باستخدام switch و case و break و default.",
//     readTimeMin: 3,
//     w3RefSlug: "cs_switch.php",
//     sections: [
//       {
//         heading: "متى نستخدم switch؟",
//         body: "بدلاً من كتابة عدة جمل else if لمقارنة نفس المتغير بقيم ثابتة (مثل أيام الأسبوع أو خيارات قائمة)، نستخدم switch لأنها أوضح وأسرع.",
//         bullets: [
//           "كل case يحتوي كوداً يجب أن ينتهي بـ break (أو return) في C# لمنع التداخل",
//           "الفرع default اختياري ويعمل إذا لم تطابق أي حالة",
//         ],
//       },
//     ],
//     playground: {
//       title: "طباعة اسم اليوم باستخدام switch",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     int day = 4;
//     switch (day)
//     {
//       case 1: Console.WriteLine("Saturday"); break;
//       case 2: Console.WriteLine("Sunday"); break;
//       case 3: Console.WriteLine("Monday"); break;
//       case 4: Console.WriteLine("Tuesday"); break;
//       case 5: Console.WriteLine("Wednesday"); break;
//       default: Console.WriteLine("Weekend / Other"); break;
//     }
//   }
// }`,
//       expectedOutput: "Tuesday",
//     },
//     exercise: {
//       question: "ما الكلمة المفتاحية التي تُستخدم لتنفيذ كود عند عدم تطابق أي case في switch؟",
//       options: ["else", "fallback", "default", "otherwise"],
//       correctIndex: 2,
//       explanation: "الفرع default يعمل تلقائياً إذا لم تتطابق قيمة التعبير مع أي case.",
//     },
//   },
//   {
//     id: "loops",
//     trackId: "basics",
//     titleAr: "الحلقات التكرارية (While, For, Foreach, Break/Continue)",
//     titleEn: "C# Loops & Break/Continue",
//     summary: "تكرار الكود بكفاءة عبر while، do/while، for، foreach والتحكم بالخروج والتخطي عبر break و continue.",
//     readTimeMin: 5,
//     w3RefSlug: "cs_for_loop.php",
//     sections: [
//       {
//         heading: "أنواع الحلقات في C#",
//         body: "الحلقات توفر عليك تكرار نفس الكود وتجعله ديناميكياً:",
//         table: {
//           headers: ["الحلقة", "متى نستخدمها؟"],
//           rows: [
//             ["while", "عندما لا تعرف عدد التكرارات مسبقاً وتعتمد على شرط يُفحص قبل الدخول"],
//             ["do { } while", "تضمن تنفيذ الكود مرة واحدة على الأقل قبل فحص الشرط"],
//             ["for", "عندما تعرف عدد التكرارات بدقة (بداية؛ شرط؛ زيادة)"],
//             ["foreach", "للمرور السريع والآمن على كل عناصر مصفوفة أو قائمة دون فهرس"],
//           ],
//         },
//         bullets: [
//           "break: تُنهي الحلقة فوراً وتخرج منها.",
//           "continue: تتخطى الدورة الحالية فقط وتنتقل مباشرة للدورة التالية.",
//         ],
//       },
//     ],
//     playground: {
//       title: "مقارنة for و while و foreach و continue/break",
//       code: `using System;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     // For loop skipping 3 and stopping at 6
//     Console.Write("For: ");
//     for (int i = 1; i <= 8; i++)
//     {
//       if (i == 3) continue;
//       if (i == 6) break;
//       Console.Write(i + " ");
//     }
//     Console.WriteLine();
//
//     // Foreach over courses
//     string[] subjects = { "OOP", "File Processing", "Assembly" };
//     foreach (string s in subjects)
//     {
//       Console.WriteLine("- " + s);
//     }
//   }
// }`,
//       expectedOutput: "For: 1 2 4 5 \n- OOP\n- File Processing\n- Assembly",
//     },
//     exercise: {
//       question: "ما الفرق الأساسي بين break و continue داخل حلقة for؟",
//       options: [
//         "لا يوجد فرق بينهما",
//         "break تخرج من الحلقة نهائياً، بينما continue تتخطى التكرار الحالي فقط",
//         "continue تخرج من البرنامج كله",
//         "break تعمل فقط في switch",
//       ],
//       correctIndex: 1,
//       explanation: "break تنهي الحلقة بأكملها، أما continue فتقفز مباشرة لبداية الدورة التالية في نفس الحلقة.",
//     },
//   },
//   {
//     id: "arrays",
//     trackId: "basics",
//     titleAr: "المصفوفات (1D & 2D Arrays)",
//     titleEn: "C# Arrays, Sort & Multidimensional",
//     summary: "تخزين مجموعة قيم من نفس النوع، التكرار عليها، ترتيبها بـ Array.Sort، دوال System.Linq، والمصفوفات ثنائية الأبعاد.",
//     readTimeMin: 5,
//     w3RefSlug: "cs_arrays.php",
//     sections: [
//       {
//         heading: "المصفوفات أحادية ومتعددة الأبعاد",
//         body: "تخزن المصفوفة عدة قيم من نفس النوع في متغير واحد، وتبدأ الفهارس دائماً من 0.",
//         bullets: [
//           "تعريف مصفوفة: string[] cars = {\"Volvo\", \"BMW\", \"Ford\"};",
//           "عدد العناصر: cars.Length — الترتيب التصاعدي: Array.Sort(cars);",
//           "مع using System.Linq تحصل على: nums.Max()، nums.Min()، nums.Sum()، nums.Average()",
//           "مصفوفة ثنائية الأبعاد (جدول): int[,] grid = { {1, 4, 2}, {3, 6, 8} }; والوصول عبر grid[row, col]",
//         ],
//       },
//     ],
//     playground: {
//       title: "ترتيب المصفوفات و LINQ ومصفوفة 2D",
//       code: `using System;
// using System.Linq;
//
// class Program
// {
//   static void Main(string[] args)
//   {
//     int[] grades = { 78, 95, 64, 99, 82 };
//     Array.Sort(grades);
//     Console.WriteLine("Sorted: " + string.Join(", ", grades));
//     Console.WriteLine($"Max: {grades.Max()}, Min: {grades.Min()}, Sum: {grades.Sum()}");
//
//     int[,] matrix = { { 1, 2, 3 }, { 4, 5, 6 } };
//     Console.WriteLine("Matrix[1, 2] = " + matrix[1, 2]);
//   }
// }`,
//       expectedOutput: "Sorted: 64, 78, 82, 95, 99\nMax: 99, Min: 64, Sum: 418\nMatrix[1, 2] = 6",
//     },
//     exercise: {
//       question: "في المصفوفة int[] a = {10, 20, 30, 40}; ما قيمة a[2]؟",
//       options: ["10", "20", "30", "40"],
//       correctIndex: 2,
//       explanation: "الفهرسة تبدأ من 0: a[0]=10، a[1]=20، a[2]=30، a[3]=40.",
//     },
//   },
//
//   // ==================== TRACK 2: METHODS ====================
//   {
//     id: "methods",
//     trackId: "methods",
//     titleAr: "الدوال (C# Methods)",
//     titleEn: "C# Methods",
//     summary: "كيفية كتابة كود قابل لإعادة الاستخدام عبر تعريف الدوال واستدعائها عدة مرات.",
//     readTimeMin: 3,
//     w3RefSlug: "cs_methods.php",
//     sections: [
//       {
//         heading: "تعريف واستدعاء الدالة",
//         body: "الدالة (Method) هي كتلة كود لا تعمل إلا عند استدعائها، وتساعدك على تقسيم البرنامج ومنع تكرار الكود (مبدأ DRY: Don't Repeat Yourself).",
//         bullets: [
//           "static تعني أن الدالة تابعة للكلاس نفسه (يمكن استدعاؤها من Main مباشرة)",
//           "void تعني أن الدالة لا تُرجع قيمة",
//           "في C# يفضل أن تبدأ أسماء الدوال بحرف كبير (PascalCase) مثل PrintGreeting()",
//         ],
//       },
//     ],
//     playground: {
//       title: "تعريف واستدعاء دالة عدة مرات",
//       code: `using System;
//
// class Program
// {
//   static void GreetStudent()
//   {
//     Console.WriteLine("Welcome to CS 210 - OOP with C#!");
//   }
//
//   static void Main(string[] args)
//   {
//     GreetStudent();
//     GreetStudent();
//   }
// }`,
//       expectedOutput: "Welcome to CS 210 - OOP with C#!\nWelcome to CS 210 - OOP with C#!",
//     },
//     exercise: {
//       question: "ماذا تعني الكلمة void قبل اسم الدالة؟",
//       options: [
//         "الدالة لا تستقبل معاملات",
//         "الدالة لا تُرجع أي قيمة",
//         "الدالة خاصة private",
//         "الدالة فارغة من الكود",
//       ],
//       correctIndex: 1,
//       explanation: "void تعني أن الدالة تنفذ مهمة فقط ولا تعيد قيمة عبر return.",
//     },
//   },
//   {
//     id: "method-parameters",
//     trackId: "methods",
//     titleAr: "المعاملات، القيم الافتراضية، Return و Named Args",
//     titleEn: "Method Parameters, Default & Return",
//     summary: "تمرير البيانات للدوال، القيم الافتراضية الاختيارية، إرجاع النتائج بـ return، والمعاملات المسماة Named Arguments.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_method_parameters.php",
//     sections: [
//       {
//         heading: "قوة المعاملات والقيم المرجعة",
//         body: "يمكن تمرير أي عدد من المعاملات (Parameters) للدالة، كما يمكن تحديد قيمة افتراضية (Default Parameter) وإرجاع قيمة باستخدام return.",
//         bullets: [
//           "Default Parameter: static void Greet(string country = \"Egypt\") — لو لم تمرر قيمة ستُستخدم Egypt تلقائياً",
//           "Return Value: استبدل void بنوع القيمة المرجعة مثل int أو double واستخدم return",
//           "Named Arguments: يمكنك تمرير القيم بأسمائها بأي ترتيب مثل Calc(height: 10, width: 5)",
//         ],
//       },
//     ],
//     playground: {
//       title: "دوال بـ Return وقيمة افتراضية",
//       code: `using System;
//
// class Program
// {
//   static int CalculateTotal(int a, int b)
//   {
//     return a + b;
//   }
//
//   static void Welcome(string name, string univ = "CIC")
//   {
//     Console.WriteLine($"Hello {name} from {univ}!");
//   }
//
//   static void Main(string[] args)
//   {
//     int sum = CalculateTotal(45, 54);
//     Console.WriteLine("Score: " + sum);
//     Welcome("Omar");
//     Welcome("Sara", "CIC CS Dept");
//   }
// }`,
//       expectedOutput: "Score: 99\nHello Omar from CIC!\nHello Sara from CIC CS Dept!",
//     },
//     exercise: {
//       question: "إذا عرّفت الدالة static void Show(string city = \"Cairo\") ثم استدعيتها Show(); ماذا ستكون قيمة city؟",
//       options: ["null", "نص فارغ \"\"", "\"Cairo\"", "خطأ ترجمة"],
//       correctIndex: 2,
//       explanation: "عند عدم تمرير قيمة للمعامل الاختياري، تستخدم C# القيمة الافتراضية \"Cairo\".",
//     },
//   },
//   {
//     id: "ref-out",
//     trackId: "methods",
//     titleAr: "التمرير بالمرجع (ref و out)",
//     titleEn: "C# ref and out Parameters",
//     summary: "الفرق الجوهري بين التمرير بالقيمة Pass-by-Value والتمرير بالمرجع باستخدام ref و out.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_method_parameters_ref.php",
//     sections: [
//       {
//         heading: "الفرق بين ref و out (سؤال امتحان متكرر!)",
//         body: "افتراضياً في C#، الأنواع الأساسية (مثل int) تُمرر بالقيمة (نسخة)، لذا تعديلها داخل الدالة لا يغير المتغير الأصلي. لتعديل المتغير الأصلي نستخدم ref أو out:",
//         table: {
//           headers: ["المقارنة", "ref", "out"],
//           rows: [
//             ["التهيئة قبل الاستدعاء", "يجب إعطاء المتغير قيمة قبل تمريره", "لا يُشترط إعطاؤه قيمة قبل التمرير"],
//             ["التعيين داخل الدالة", "اختياري (يمكن قراءته وتعديله)", "إجباري قبل خروج الدالة"],
//             ["الاستخدام الشائع", "تعديل متغير موجود (مثل Swap)", "إرجاع أكثر من قيمة من دالة واحدة (مثل TryParse)"],
//           ],
//         },
//         tip: "تذكّر دائماً: يجب كتابة الكلمة ref أو out في تعريف الدالة وعند استدعائها معاً!",
//       },
//     ],
//     playground: {
//       title: "مثال ref لتبديل رقمين و out لإرجاع نتيجتين",
//       code: `using System;
//
// class Program
// {
//   static void DoubleValue(ref int n)
//   {
//     n = n * 2;
//   }
//
//   static void Divide(int a, int b, out int quotient, out int remainder)
//   {
//     quotient = a / b;
//     remainder = a % b;
//   }
//
//   static void Main(string[] args)
//   {
//     int x = 15;
//     DoubleValue(ref x);
//     Console.WriteLine("After ref DoubleValue: " + x);
//
//     int q, r;
//     Divide(17, 5, out q, out r);
//     Console.WriteLine($"17 / 5 = {q}, Remainder = {r}");
//   }
// }`,
//       expectedOutput: "After ref DoubleValue: 30\n17 / 5 = 3, Remainder = 2",
//     },
//     exercise: {
//       question: "أي عبارة صحيحة عن معامل out في C#؟",
//       options: [
//         "يجب تهيئة المتغير قبل تمريره للدالة",
//         "يجب على الدالة إسناد قيمة لمعامل out قبل أن تنتهي",
//         "لا يمكن استخدام out مع int",
//         "out يمرر نسخة فقط ولا يغير المتغير الأصلي",
//       ],
//       correctIndex: 1,
//       explanation: "مع out لا يلزم تهيئة المتغير قبل الاستدعاء، لكن يُجبرك المترجم على إسناد قيمة له داخل الدالة قبل الرجوع.",
//     },
//   },
//   {
//     id: "method-overloading",
//     trackId: "methods",
//     titleAr: "تحميل الدوال الزائد (Method Overloading)",
//     titleEn: "C# Method Overloading",
//     summary: "تعريف أكثر من دالة بنفس الاسم مع اختلاف عدد أو نوع المعاملات (Compile-Time Polymorphism).",
//     readTimeMin: 3,
//     w3RefSlug: "cs_method_overloading.php",
//     sections: [
//       {
//         heading: "قواعد Method Overloading",
//         body: "يسمح لك Method Overloading بتعريف عدة دوال تحمل نفس الاسم طالما يختلف توقيع المعاملات (Parameter Signature): إما في عدد المعاملات أو نوعها أو ترتيب أنواعها.",
//         tip: "انتبه لسؤال الامتحان الشهير: تغيير نوع القيمة المرجعة (Return Type) فقط مع نفس المعاملات لا يُعتبر Overloading ويسبب خطأ ترجمة!",
//       },
//     ],
//     playground: {
//       title: "دالتان بنفس الاسم PlusMethod لأنواع مختلفة",
//       code: `using System;
//
// class Program
// {
//   static int PlusInt(int x, int y)
//   {
//     return x + y;
//   }
//
//   static double PlusDouble(double x, double y)
//   {
//     return x + y;
//   }
//
//   // Note: In C#, both can share the exact name PlusMethod!
//   static void Main(string[] args)
//   {
//     Console.WriteLine("Int sum: " + PlusInt(8, 5));
//     Console.WriteLine("Double sum: " + PlusDouble(4.3, 6.26));
//   }
// }`,
//       expectedOutput: "Int sum: 13\nDouble sum: 10.56",
//     },
//     exercise: {
//       question: "هل يمكن عمل Method Overloading بتغيير نوع الإرجاع (Return Type) فقط مع إبقاء نفس الاسم والمعاملات؟",
//       options: ["نعم دائماً", "لا، يجب أن يختلف عدد أو نوع المعاملات", "فقط مع void", "فقط داخل الكلاسات الموروثة"],
//       correctIndex: 1,
//       explanation: "توقيع الدالة في Overloading يعتمد على اسم الدالة وعدد/أنواع معاملاتها فقط، وليس على Return Type.",
//     },
//   },
//   {
//     id: "scope-recursion",
//     trackId: "methods",
//     titleAr: "النطاق والتكرار الذاتي (Scope & Recursion)",
//     titleEn: "C# Scope & Recursion",
//     summary: "أين يمكن الوصول للمتغيرات (Method/Block/Class Scope)، وكيف تستدعي الدالة نفسها لحل مسائل مثل المضروب Factorial.",
//     readTimeMin: 4,
//     w3RefSlug: "cs_recursion.php",
//     sections: [
//       {
//         heading: "نطاق المتغيرات (Scope)",
//         body: "المتغير المعرّف داخل دالة (Local Variable) أو داخل بلوك if/for لا يمكن الوصول إليه خارج الأقواس المعقوفة { } الخاصة به، بينما الحقول داخل الكلاس (Class Scope) يمكن الوصول إليها من كل دوال الكلاس.",
//       },
//       {
//         heading: "التكرار الذاتي (Recursion)",
//         body: "Recursion هو استدعاء الدالة لنفسها لتقسيم مسألة كبيرة إلى نسخة أصغر. يجب دائماً وجود شرط توقف (Base Case) وإلا سيحدث StackOverflowException!",
//       },
//     ],
//     playground: {
//       title: "حساب المضروب (Factorial) ومجموع الأرقام بـ Recursion",
//       code: `using System;
//
// class Program
// {
//   static int Factorial(int n)
//   {
//     if (n <= 1) return 1; // Base case
//     return n * Factorial(n - 1);
//   }
//
//   static int SumUpTo(int k)
//   {
//     if (k <= 0) return 0;
//     return k + SumUpTo(k - 1);
//   }
//
//   static void Main(string[] args)
//   {
//     Console.WriteLine("5! = " + Factorial(5));
//     Console.WriteLine("Sum(1..10) = " + SumUpTo(10));
//   }
// }`,
//       expectedOutput: "5! = 120\nSum(1..10) = 55",
//     },
//     exercise: {
//       question: "ماذا يحدث إذا نسيت شرط التوقف (Base Case) في دالة Recursion؟",
//       options: [
//         "ترجع 0 تلقائياً",
//         "تعمل مرة واحدة فقط",
//         "يحدث StackOverflowException بسبب استدعاء لا نهائي",
//         "يتجاهلها المترجم",
//       ],
//       correctIndex: 2,
//       explanation: "بدون Base Case تستمر الدالة في استدعاء نفسها حتى تمتلئ ذاكرة الـ Call Stack ويحدث StackOverflowException.",
//     },
//   },
// ];
//