import type { MachineSeedCategory } from './demo-seed-types';

export const machineCatalog: MachineSeedCategory[] = [
  {
    nameEn: 'CNC Machines',
    nameAr: 'ماكينات سي إن سي',
    machines: [
      { nameEn: 'CNC Lathe', nameAr: 'مخرطة CNC' },
      {
        nameEn: 'CNC Milling Machine',
        nameAr: 'ماكينة تفريز بنظام التحكم الرقمي',
      },
      { nameEn: 'CNC Router', nameAr: 'ماكينة راوتر CNC' },
      {
        nameEn: 'CNC Grinding Machine',
        nameAr: 'ماكينة تجليخ بنظام التحكم الرقمي',
      },
      {
        nameEn: 'Wire EDM Machine',
        nameAr: 'ماكينة قطع بالتفريغ الكهربائي السلكي',
      },
    ],
  },
  {
    nameEn: 'Metal Forming and Fabrication',
    nameAr: 'تشكيل وتصنيع المعادن',
    machines: [
      { nameEn: 'Hydraulic Press Brake', nameAr: 'مكبس ثني هيدروليكي' },
      { nameEn: 'Hydraulic Shearing Machine', nameAr: 'مقص ألواح هيدروليكي' },
      { nameEn: 'Power Press', nameAr: 'مكبس ميكانيكي' },
      { nameEn: 'Plate Rolling Machine', nameAr: 'ماكينة درفلة الألواح' },
      { nameEn: 'Metal Stamping Press', nameAr: 'مكبس كبس وتشكيل المعادن' },
      { nameEn: 'Tube Bending Machine', nameAr: 'ماكينة ثني الأنابيب' },
    ],
  },
  {
    nameEn: 'Laser Cutters',
    nameAr: 'ماكينات قص ليزر',
    machines: [
      { nameEn: 'Fiber Laser Cutter', nameAr: 'ماكينة قطع بليزر الفايبر' },
      { nameEn: 'CO2 Laser Cutter', nameAr: 'ماكينة قطع بليزر CO2' },
    ],
  },
  {
    nameEn: 'Welding Machines',
    nameAr: 'ماكينات لحام',
    machines: [
      { nameEn: 'MIG Welder', nameAr: 'ماكينة لحام MIG' },
      { nameEn: 'TIG Welder', nameAr: 'ماكينة لحام TIG' },
      {
        nameEn: 'Shielded Metal Arc Welding Set',
        nameAr: 'جهاز لحام بالقوس المعدني المغطى',
      },
      {
        nameEn: 'Submerged Arc Welding System',
        nameAr: 'منظومة لحام بالقوس المغمور',
      },
      {
        nameEn: 'Resistance Spot Welder',
        nameAr: 'ماكينة لحام نقطي بالمقاومة',
      },
      { nameEn: 'Robotic Welding Cell', nameAr: 'خلية لحام روبوتية' },
    ],
  },
  {
    nameEn: 'Foundry and Heat Treatment',
    nameAr: 'المسابك والمعالجة الحرارية',
    machines: [
      {
        nameEn: 'Induction Melting Furnace',
        nameAr: 'فرن صهر بالحث الكهرومغناطيسي',
      },
      { nameEn: 'Die Casting Machine', nameAr: 'ماكينة صب بالقوالب تحت الضغط' },
      { nameEn: 'Sand Molding Line', nameAr: 'خط تشكيل القوالب الرملية' },
      { nameEn: 'Heat Treatment Furnace', nameAr: 'فرن معالجة حرارية' },
      {
        nameEn: 'Shot Blasting Machine',
        nameAr: 'ماكينة تنظيف بالخردق المعدني',
      },
    ],
  },
  {
    nameEn: 'Textile Machinery',
    nameAr: 'ماكينات غزل ونسيج',
    machines: [
      { nameEn: 'Spinning Machine', nameAr: 'ماكينة غزل' },
      { nameEn: 'Air-Jet Loom', nameAr: 'نول نفاث بالهواء' },
      { nameEn: 'Rapier Loom', nameAr: 'نول ذو مقذاف' },
      { nameEn: 'Circular Knitting Machine', nameAr: 'ماكينة حياكة دائرية' },
      { nameEn: 'Fabric Dyeing Machine', nameAr: 'ماكينة صباغة الأقمشة' },
      {
        nameEn: 'Textile Stenter Frame',
        nameAr: 'ماكينة تثبيت وتجفيف الأقمشة',
      },
      {
        nameEn: 'Automatic Fabric Spreading Machine',
        nameAr: 'ماكينة فرد الأقمشة آلياً',
      },
    ],
  },
  {
    nameEn: 'Automotive Assembly and Service',
    nameAr: 'تجميع وصيانة المركبات',
    machines: [
      {
        nameEn: 'Automotive Assembly Conveyor',
        nameAr: 'ناقل خط تجميع المركبات',
      },
      { nameEn: 'Wheel Alignment System', nameAr: 'جهاز ضبط زوايا العجلات' },
      {
        nameEn: 'Engine Diagnostic Scanner',
        nameAr: 'جهاز تشخيص أعطال المحرك',
      },
      { nameEn: 'Vehicle Lift', nameAr: 'رافعة صيانة المركبات' },
      { nameEn: 'Automotive Paint Booth', nameAr: 'كابينة دهان المركبات' },
      {
        nameEn: 'Torque-Controlled Assembly Tool',
        nameAr: 'عدة تجميع مضبوطة العزم',
      },
    ],
  },
  {
    nameEn: 'Food Processing',
    nameAr: 'ماكينات تصنيع أغذية',
    machines: [
      { nameEn: 'Industrial Mixing Kettle', nameAr: 'غلاية خلط صناعية' },
      { nameEn: 'Dough Kneader', nameAr: 'عجانة صناعية للعجين' },
      { nameEn: 'Continuous Pasteurizer', nameAr: 'وحدة بسترة مستمرة' },
      { nameEn: 'Rotary Filling Machine', nameAr: 'ماكينة تعبئة دوارة' },
      { nameEn: 'Industrial Slicer', nameAr: 'ماكينة تقطيع صناعية' },
      { nameEn: 'Spiral Freezer', nameAr: 'مجمد حلزوني صناعي' },
    ],
  },
  {
    nameEn: 'Packaging Machines',
    nameAr: 'ماكينات تعبئة وتغليف',
    machines: [
      {
        nameEn: 'Vertical Form Fill Seal Machine',
        nameAr: 'ماكينة تشكيل وتعبئة ولحام رأسية',
      },
      {
        nameEn: 'Carton Erector and Sealer',
        nameAr: 'ماكينة تشكيل وإغلاق الكراتين',
      },
      { nameEn: 'Shrink Wrap Machine', nameAr: 'ماكينة تغليف حراري' },
      { nameEn: 'Pallet Stretch Wrapper', nameAr: 'ماكينة لف المنصات بالتمدد' },
      {
        nameEn: 'Corrugated Board Flexo Folder Gluer',
        nameAr: 'ماكينة طباعة وطي ولصق الكرتون المضلع',
      },
      { nameEn: 'Labeling Machine', nameAr: 'ماكينة وضع الملصقات' },
    ],
  },
  {
    nameEn: 'Printing Press',
    nameAr: 'ماكينات طباعة',
    machines: [
      { nameEn: 'Offset Printer', nameAr: 'ماكينة طباعة أوفست' },
      {
        nameEn: 'Flexographic Printing Press',
        nameAr: 'ماكينة طباعة فلكسوغرافية',
      },
      { nameEn: 'Digital Printer', nameAr: 'ماكينة طباعة رقمية' },
      { nameEn: 'Paper Guillotine Cutter', nameAr: 'مقص ورق صناعي' },
      { nameEn: 'Perfect Binder', nameAr: 'ماكينة تجليد حراري للكتب' },
      {
        nameEn: 'Laminating Machine',
        nameAr: 'ماكينة تغليف الورق بطبقة واقية',
      },
    ],
  },
  {
    nameEn: 'Injection Molding',
    nameAr: 'حقن بلاستيك',
    machines: [
      {
        nameEn: 'Hydraulic Injection Molding',
        nameAr: 'ماكينة حقن بلاستيك هيدروليكية',
      },
      {
        nameEn: 'Electric Injection Molding',
        nameAr: 'ماكينة حقن بلاستيك كهربائية',
      },
      { nameEn: 'Blow Molding Machine', nameAr: 'ماكينة نفخ البلاستيك' },
      { nameEn: 'Twin-Screw Extruder', nameAr: 'ماكينة بثق ثنائية اللولب' },
      {
        nameEn: 'Thermoforming Machine',
        nameAr: 'ماكينة تشكيل حراري للألواح البلاستيكية',
      },
      {
        nameEn: 'Rubber Compression Molding Press',
        nameAr: 'مكبس قولبة ضغط للمطاط',
      },
      { nameEn: 'Plastic Granulator', nameAr: 'ماكينة تحبيب البلاستيك' },
    ],
  },
  {
    nameEn: 'Construction and Cement Production',
    nameAr: 'معدات البناء وإنتاج الأسمنت',
    machines: [
      { nameEn: 'Concrete Batching Plant', nameAr: 'محطة خلط الخرسانة' },
      { nameEn: 'Rotary Cement Kiln', nameAr: 'فرن أسمنت دوار' },
      { nameEn: 'Jaw Crusher', nameAr: 'كسارة فكية' },
      {
        nameEn: 'Concrete Block Making Machine',
        nameAr: 'ماكينة تصنيع البلوك الخرساني',
      },
      { nameEn: 'Asphalt Mixing Plant', nameAr: 'محطة خلط الأسفلت' },
    ],
  },
  {
    nameEn: 'Electrical and Power Systems',
    nameAr: 'الأنظمة الكهربائية ومعدات الطاقة',
    machines: [
      { nameEn: 'Power Transformer', nameAr: 'محول قدرة كهربائي' },
      { nameEn: 'Medium-Voltage Switchgear', nameAr: 'لوحات توزيع جهد متوسط' },
      { nameEn: 'Diesel Generator Set', nameAr: 'مجموعة توليد كهرباء بالديزل' },
      {
        nameEn: 'Industrial Motor and Drive',
        nameAr: 'محرك كهربائي صناعي مع مغير سرعة',
      },
      { nameEn: 'Cable Extrusion Line', nameAr: 'خط بثق الكابلات الكهربائية' },
    ],
  },
  {
    nameEn: 'Industrial Automation and Robotics',
    nameAr: 'الأتمتة الصناعية والروبوتات',
    machines: [
      {
        nameEn: 'PLC-Controlled Production Line',
        nameAr: 'خط إنتاج بتحكم وحدات PLC',
      },
      {
        nameEn: 'Six-Axis Industrial Robot',
        nameAr: 'روبوت صناعي سداسي المحاور',
      },
      { nameEn: 'SCADA Control System', nameAr: 'منظومة تحكم ومراقبة SCADA' },
      {
        nameEn: 'Machine Vision Inspection System',
        nameAr: 'منظومة فحص بالرؤية الآلية',
      },
      {
        nameEn: 'Pneumatic Pick-and-Place Unit',
        nameAr: 'وحدة مناولة هوائية للالتقاط والوضع',
      },
    ],
  },
  {
    nameEn: 'HVAC and Refrigeration',
    nameAr: 'التكييف والتبريد الصناعي',
    machines: [
      { nameEn: 'Chiller Plant', nameAr: 'محطة مبردات مياه' },
      {
        nameEn: 'Industrial Screw Compressor',
        nameAr: 'ضاغط هواء صناعي لولبي',
      },
      {
        nameEn: 'Refrigeration Compressor Rack',
        nameAr: 'مجموعة ضواغط تبريد مركزية',
      },
      { nameEn: 'Air Handling Unit', nameAr: 'وحدة مناولة هواء' },
      { nameEn: 'Cooling Tower', nameAr: 'برج تبريد صناعي' },
    ],
  },
  {
    nameEn: 'Woodworking Machinery',
    nameAr: 'ماكينات نجارة',
    machines: [
      {
        nameEn: 'CNC Panel Nesting Machine',
        nameAr: 'ماكينة تعشيق ألواح خشبية بنظام التحكم الرقمي',
      },
      { nameEn: 'Panel Saw', nameAr: 'منشار ألواح خشبية' },
      { nameEn: 'Edge Banding Machine', nameAr: 'ماكينة تلزيق حواف الألواح' },
      { nameEn: 'Wide-Belt Sander', nameAr: 'ماكينة صنفرة عريضة السير' },
      {
        nameEn: 'Automatic Planer and Moulder',
        nameAr: 'ماكينة تسوية وتشكيل خشب آلية',
      },
    ],
  },
  {
    nameEn: 'Glass and Ceramics',
    nameAr: 'صناعة الزجاج والسيراميك',
    machines: [
      { nameEn: 'Glass Tempering Furnace', nameAr: 'فرن تقسية الزجاج' },
      {
        nameEn: 'Glass Edge Grinding Machine',
        nameAr: 'ماكينة تجليخ حواف الزجاج',
      },
      { nameEn: 'Ceramic Tile Press', nameAr: 'مكبس بلاط السيراميك' },
      { nameEn: 'Tunnel Kiln', nameAr: 'فرن نفق صناعي' },
      {
        nameEn: 'Glass Bottle Forming Machine',
        nameAr: 'ماكينة تشكيل الزجاجات الزجاجية',
      },
    ],
  },
  {
    nameEn: 'Oil, Gas and Process Equipment',
    nameAr: 'معدات النفط والغاز والعمليات الصناعية',
    machines: [
      { nameEn: 'Centrifugal Process Pump', nameAr: 'مضخة طرد مركزي للعمليات' },
      {
        nameEn: 'Shell-and-Tube Heat Exchanger',
        nameAr: 'مبادل حراري ذو غلاف وأنابيب',
      },
      { nameEn: 'Pressure Vessel', nameAr: 'وعاء ضغط صناعي' },
      { nameEn: 'Gas Compressor', nameAr: 'ضاغط غاز صناعي' },
      {
        nameEn: 'Pipeline Pigging System',
        nameAr: 'منظومة تنظيف وفحص خطوط الأنابيب',
      },
    ],
  },
  {
    nameEn: 'Heavy Equipment',
    nameAr: 'معدات ثقيلة',
    machines: [
      { nameEn: 'Belt Conveyor System', nameAr: 'منظومة ناقل بالحزام' },
      { nameEn: 'Vibrating Screen', nameAr: 'غربال اهتزازي' },
      { nameEn: 'Cone Crusher', nameAr: 'كسارة مخروطية' },
      { nameEn: 'Excavator', nameAr: 'حفار' },
      { nameEn: 'Waste Baling Press', nameAr: 'مكبس كبس المخلفات' },
    ],
  },
];

