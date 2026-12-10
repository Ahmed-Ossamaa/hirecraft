import type { CompanySeed } from './demo-seed-types';

const role = (
  title: string,
  machine: string,
  duty: string,
  requirements: string[],
) => ({ title, machine, duty, requirements });

export const baseRequirements = [
  'Read technical drawings, machine manuals and standard operating procedures.',
  'Record production, inspection and maintenance data accurately for each shift.',
  'Follow lockout/tagout, PPE and site safety procedures before intervention.',
];

export const companies: CompanySeed[] = [
  {
    name: 'NileAxis Precision Components',
    domain: 'nileaxis.com',
    industry: 'MACHINERY',
    country: 'Egypt',
    city: '10th of Ramadan',
    address: 'Industrial Zone A3, 10th of Ramadan City',
    phone: '+20 55 410 2300',
    description:
      'A fictional Egyptian manufacturer of precision machined components and production tooling for regional equipment makers. The plant runs CNC turning, milling and inspection cells with a strong focus on traceability and preventive maintenance.',
    specialties: [
      'Precision machining',
      'Industrial tooling',
      'CNC production',
    ],
    website: 'https://nileaxis.example.com',
    foundedYear: 2008,
    size: '51–200',
    salaryCurrency: 'EGP',
    salaryBase: 16000,
    workContext:
      'precision components for pumps, conveyors and industrial equipment',
    roles: [
      role(
        'CNC Turning Operator',
        'CNC Lathe',
        'set up turning jobs, verify offsets and measure finished shafts against the control plan',
        [
          'At least 2 years operating CNC turning centers.',
          'Confident use of micrometers, bore gauges and first-piece inspection.',
        ],
      ),
      role(
        'CNC Milling Technician',
        'CNC Milling Machine',
        'prepare fixtures, load approved programs and machine housings to drawing tolerances',
        [
          'At least 3 years in CNC milling production.',
          'Able to interpret GD&T and maintain tool-life records.',
        ],
      ),
      role(
        'CNC Router Operator',
        'CNC Router',
        'produce non-metallic machine guards and prototype panels from approved CAD/CAM files',
        [
          'Experience setting work coordinates and checking tool paths.',
          'Basic CAD/CAM and safe material handling skills.',
        ],
      ),
      role(
        'Grinding Machine Operator',
        'CNC Grinding Machine',
        'finish precision surfaces and maintain wheel condition for repeatable component geometry',
        [
          'Experience with surface or cylindrical grinding.',
          'Able to document dimensional checks and wheel changes.',
        ],
      ),
      role(
        'Wire EDM Technician',
        'Wire EDM Machine',
        'cut hardened tool components and verify profiles using inspection equipment',
        [
          'At least 2 years of wire EDM setup and operation.',
          'Knowledge of electrode wire, dielectric care and profile inspection.',
        ],
      ),
      role(
        'Laser Cutting Operator',
        'Fiber Laser Cutter',
        'cut sheet-metal brackets and machine covers while controlling material nesting and edge quality',
        [
          'Experience with fiber laser cutting and sheet-metal handling.',
          'Able to identify heat distortion and maintain cut-quality records.',
        ],
      ),
      role(
        'Press Brake Operator',
        'Hydraulic Press Brake',
        'form enclosures and brackets to approved bend sequences and dimensional tolerances',
        [
          'Experience selecting tooling and calculating bend allowances.',
          'Able to use angle gauges and follow lifting procedures.',
        ],
      ),
      role(
        'Hydraulic Shear Operator',
        'Hydraulic Shearing Machine',
        'prepare blanks from sheet stock and verify cut dimensions before release to machining',
        [
          'Experience with sheet-metal shearing.',
          'Understands blade clearance, back gauges and safe workholding.',
        ],
      ),
      role(
        'Mechanical Press Technician',
        'Power Press',
        'produce repeatable formed parts and check dies, guards and interlocks before each run',
        [
          'Experience with mechanical presses and die changeovers.',
          'Strong awareness of guarding and two-hand control requirements.',
        ],
      ),
      role(
        'Plate Rolling Operator',
        'Plate Rolling Machine',
        'roll cylindrical guards and equipment shells to drawing diameter and seam allowance',
        [
          'Experience with plate rolling and material spring-back.',
          'Able to read fabrication drawings and verify radii.',
        ],
      ),
      role(
        'MIG/MAG Welder',
        'MIG Welder',
        'weld equipment frames and brackets to approved work instructions and visual acceptance criteria',
        [
          'At least 3 years of production MIG/MAG welding.',
          'Can set wire feed and voltage for steel thickness and joint type.',
        ],
      ),
      role(
        'TIG Welder',
        'TIG Welder',
        'complete clean, controlled welds on stainless process fittings and precision assemblies',
        [
          'Experience welding stainless steel with TIG.',
          'Able to prepare joints and maintain shielding gas quality.',
        ],
      ),
      role(
        'Arc Welding Technician',
        'Shielded Metal Arc Welding Set',
        'repair heavy frames and fixtures while maintaining preheat and weld sequence controls',
        [
          'Experience with SMAW on structural steel.',
          'Can select electrodes and identify common weld defects.',
        ],
      ),
      role(
        'Welding Cell Operator',
        'Robotic Welding Cell',
        'load fixtures, verify robot programs and inspect sample welds before production release',
        [
          'Experience tending robotic welding cells.',
          'Understands fixture location, teach-pendant safety and weld checks.',
        ],
      ),
      role(
        'PLC Production Line Technician',
        'PLC-Controlled Production Line',
        'troubleshoot sensors and interlocks on automated component assembly stations',
        [
          'At least 2 years troubleshooting PLC-controlled machinery.',
          'Can read electrical schematics and use a multimeter safely.',
        ],
      ),
    ],
  },
  {
    name: 'Red Dune Building Materials',
    domain: 'reddune.com',
    industry: 'CONSTRUCTION_MATERIALS',
    country: 'Saudi Arabia',
    city: 'Riyadh',
    address: 'Second Industrial City, Street 42, Riyadh',
    phone: '+966 11 520 6400',
    description:
      'A fictional building-products manufacturer supplying precast components and ready-mix products to infrastructure contractors. Its Riyadh operation combines batching, crushing, forming and mobile plant maintenance.',
    specialties: [
      'Precast concrete',
      'Ready-mix supply',
      'Aggregate processing',
    ],
    website: 'https://reddune.example.com',
    foundedYear: 2011,
    size: '201–500',
    salaryCurrency: 'SAR',
    salaryBase: 5200,
    workContext:
      'precast building products and high-volume concrete production',
    roles: [
      role(
        'Batching Plant Operator',
        'Concrete Batching Plant',
        'control aggregate dosing, cement feed and water correction for approved concrete mix designs',
        [
          'At least 2 years in ready-mix or precast batching.',
          'Can verify weigh scale zero and maintain batch tickets.',
        ],
      ),
      role(
        'Cement Kiln Operator',
        'Rotary Cement Kiln',
        'monitor kiln temperature, feed rate and process readings during assigned production shifts',
        [
          'Experience in cement or mineral processing.',
          'Can interpret trends and escalate process deviations promptly.',
        ],
      ),
      role(
        'Crusher Plant Technician',
        'Jaw Crusher',
        'inspect feed systems, jaw plates and conveyors while maintaining safe aggregate flow',
        [
          'Experience operating or maintaining primary crushing equipment.',
          'Understands isolation, belt tracking and wear-part checks.',
        ],
      ),
      role(
        'Concrete Block Machine Operator',
        'Concrete Block Making Machine',
        'set moulds and vibration parameters to produce dimensionally consistent masonry units',
        [
          'Experience with concrete product machines.',
          'Able to perform first-off checks and maintain mould cleanliness.',
        ],
      ),
      role(
        'Asphalt Plant Operator',
        'Asphalt Mixing Plant',
        'coordinate aggregate drying, bitumen dosing and mix discharge to approved job recipes',
        [
          'Experience with asphalt production or hot-mix plants.',
          'Understands temperature control and batch documentation.',
        ],
      ),
      role(
        'Conveyor Maintenance Technician',
        'Belt Conveyor System',
        'inspect rollers, splices, drives and belt alignment across aggregate transfer routes',
        [
          'At least 3 years maintaining conveyors in a plant environment.',
          'Can perform mechanical isolation and condition checks.',
        ],
      ),
      role(
        'Vibrating Screen Operator',
        'Vibrating Screen',
        'maintain product grading by checking screen media, feed distribution and oversize return',
        [
          'Experience with screening equipment in aggregates.',
          'Can identify blinding, uneven feed and abnormal vibration.',
        ],
      ),
      role(
        'Concrete Plant Electrician',
        'Industrial Motor and Drive',
        'diagnose motor, starter and variable-speed drive faults on batching and conveying equipment',
        [
          'Industrial electrical qualification and 3 years of experience.',
          'Can read motor-control drawings and test circuits safely.',
        ],
      ),
      role(
        'Heavy Equipment Mechanic',
        'Excavator',
        'service excavators and loaders assigned to quarry and yard operations',
        [
          'Experience with heavy diesel equipment hydraulics.',
          'Can interpret service manuals and record work completed.',
        ],
      ),
      role(
        'Hydraulic Excavator Operator',
        'Excavator',
        'feed crushers and move aggregates while protecting exclusion zones and haul routes',
        [
          'Current equipment operator authorization.',
          'At least 3 years in quarry or construction operations.',
        ],
      ),
      role(
        'Pressure System Technician',
        'Pressure Vessel',
        'inspect compressed-air receivers and process vessels under the maintenance schedule',
        [
          'Experience maintaining pressure systems.',
          'Understands permit controls and inspection documentation.',
        ],
      ),
      role(
        'Heat Exchanger Mechanic',
        'Shell-and-Tube Heat Exchanger',
        'clean, inspect and reassemble plant heat exchangers during planned shutdowns',
        [
          'Industrial mechanical maintenance experience.',
          'Can follow isolation plans and torque sequence instructions.',
        ],
      ),
      role(
        'Welding Fabricator',
        'MIG Welder',
        'fabricate conveyor guards, service platforms and repair brackets to approved drawings',
        [
          'Production MIG/MAG welding experience.',
          'Can use fabrication measurements and visual weld criteria.',
        ],
      ),
      role(
        'Crushing Line Electrical Technician',
        'Medium-Voltage Switchgear',
        'support safe inspection and switching coordination for plant electrical distribution',
        [
          'Electrical diploma and medium-voltage safety training.',
          'Experience with permit-to-work and switching records.',
        ],
      ),
      role(
        'Concrete Quality Line Technician',
        'Machine Vision Inspection System',
        'verify block dimensions and surface defects using calibrated inspection procedures',
        [
          'Experience with dimensional inspection in manufacturing.',
          'Can log non-conformances and work with production supervisors.',
        ],
      ),
    ],
  },
  {
    name: 'Loom & Latitude Textiles',
    domain: 'loomlatitude.com',
    industry: 'TEXTILES',
    country: 'Egypt',
    city: 'Gharbia',
    address: 'Textile Industrial Zone, Gharbia',
    phone: '+20 40 225 7800',
    description:
      'A fictional textile mill producing woven workwear and technical fabrics. The site integrates yarn preparation, weaving, dyeing, finishing and fabric inspection under documented quality controls.',
    specialties: [
      'Workwear fabrics',
      'Technical textiles',
      'Dyeing and finishing',
    ],
    website: 'https://loomlatitude.example.com',
    foundedYear: 1998,
    size: '201–500',
    salaryCurrency: 'EGP',
    salaryBase: 14500,
    workContext:
      'woven fabrics for uniforms, workwear and industrial applications',
    roles: [
      role(
        'Ring Spinning Operator',
        'Spinning Machine',
        'monitor drafting, spindle condition and yarn breaks while keeping lot traceability intact',
        [
          'Experience in ring spinning operations.',
          'Can identify yarn faults and perform safe piecing.',
        ],
      ),
      role(
        'Air-Jet Loom Technician',
        'Air-Jet Loom',
        'set loom style parameters and resolve stoppages while protecting fabric construction quality',
        [
          'At least 2 years operating air-jet looms.',
          'Understands warp tension, air pressure and loom stop codes.',
        ],
      ),
      role(
        'Rapier Loom Technician',
        'Rapier Loom',
        'maintain rapier timing, weft insertion and fabric changeover settings',
        [
          'Experience with rapier weaving machinery.',
          'Can inspect selvage and diagnose repeated loom faults.',
        ],
      ),
      role(
        'Circular Knitting Operator',
        'Circular Knitting Machine',
        'run circular knitting orders and maintain stitch quality through yarn and needle checks',
        [
          'Experience operating circular knitting machines.',
          'Can identify needle, feeder and yarn-tension defects.',
        ],
      ),
      role(
        'Fabric Dyeing Operator',
        'Fabric Dyeing Machine',
        'prepare dye batches, load fabric and monitor temperature curves to approved shade recipes',
        [
          'Experience with textile wet processing.',
          'Can follow chemical handling and shade approval procedures.',
        ],
      ),
      role(
        'Stenter Finishing Technician',
        'Textile Stenter Frame',
        'control width, overfeed and chamber temperature to meet fabric finish specifications',
        [
          'Experience with stenter frames and finishing lines.',
          'Understands width control, shrinkage and safety interlocks.',
        ],
      ),
      role(
        'Fabric Spreading Operator',
        'Automatic Fabric Spreading Machine',
        'spread fabric plies evenly and record roll defects before cutting-room release',
        [
          'Experience in garment or textile cutting preparation.',
          'Can inspect fabric face, tension and lay alignment.',
        ],
      ),
      role(
        'Textile Line Electrician',
        'PLC-Controlled Production Line',
        'diagnose drive, sensor and control faults on spinning and weaving lines',
        [
          'Industrial electrical experience in textile machinery.',
          'Can use schematics and isolate machinery safely.',
        ],
      ),
      role(
        'Compressor Maintenance Technician',
        'Industrial Screw Compressor',
        'service compressed-air systems supporting looms and pneumatic actuators',
        [
          'Experience with screw compressors and air treatment.',
          'Can document pressure, temperature and service readings.',
        ],
      ),
      role(
        'Dye House Pump Technician',
        'Centrifugal Process Pump',
        'maintain circulation pumps and mechanical seals on dyeing and wash ranges',
        [
          'Mechanical maintenance experience in process plants.',
          'Can identify cavitation and seal leakage.',
        ],
      ),
      role(
        'Textile Quality Inspector',
        'Machine Vision Inspection System',
        'classify fabric defects and provide defect maps for customer order release',
        [
          'Experience in fabric inspection or textile quality.',
          'Accurate defect grading and reporting skills.',
        ],
      ),
      role(
        'Dye House Thermal Utility Operator',
        'Textile Stenter Frame',
        'monitor heat settings and coordinate thermal availability for wet-processing equipment',
        [
          'Experience operating industrial thermal equipment.',
          'Understands safe startup, shutdown and logkeeping.',
        ],
      ),
      role(
        'Warp Preparation Technician',
        'Spinning Machine',
        'support yarn lot preparation and traceability for scheduled warp beams',
        [
          'Experience with yarn preparation and lot control.',
          'Can follow production cards and housekeeping standards.',
        ],
      ),
      role(
        'Fabric Finishing Mechanic',
        'Textile Stenter Frame',
        'maintain finishing rollers, bearings and surface-contact components on the textile line',
        [
          'Mechanical maintenance background.',
          'Can inspect alignment, wear and lubrication condition.',
        ],
      ),
      role(
        'Textile Shift Supervisor',
        'Rapier Loom',
        'coordinate loom assignments, staffing and quality response across a weaving shift',
        [
          'At least 5 years in weaving operations, including shift coordination.',
          'Able to review downtime and quality trends with operators.',
        ],
      ),
    ],
  },
  {
    name: 'Cedarline Mobility Systems',
    domain: 'cedarline.com',
    industry: 'AUTOMOTIVE',
    country: 'United Arab Emirates',
    city: 'Sharjah',
    address: 'SAIF Zone, Sharjah',
    phone: '+971 6 521 3600',
    description:
      'A fictional vehicle component and fleet-service manufacturer supporting commercial transport operators. Its facility assembles sub-systems, maintains diagnostic bays and coats fabricated components.',
    specialties: ['Vehicle components', 'Fleet service', 'Assembly operations'],
    website: 'https://cedarline.example.com',
    foundedYear: 2014,
    size: '51–200',
    salaryCurrency: 'AED',
    salaryBase: 4800,
    workContext:
      'commercial vehicle assemblies and component service operations',
    roles: [
      role(
        'Automotive Assembly Operator',
        'Automotive Assembly Conveyor',
        'assemble vehicle sub-systems at takt time and confirm each station check before handoff',
        [
          'Experience in automotive or mechanical assembly.',
          'Can use torque tools and follow build sequence sheets.',
        ],
      ),
      role(
        'Wheel Alignment Technician',
        'Wheel Alignment System',
        'measure and adjust steering geometry after suspension or chassis work',
        [
          'Automotive service qualification or equivalent experience.',
          'Can interpret alignment readings and document before/after values.',
        ],
      ),
      role(
        'Vehicle Diagnostic Technician',
        'Engine Diagnostic Scanner',
        'diagnose engine and electronic-control faults and report evidence before parts replacement',
        [
          'At least 3 years in vehicle diagnostics.',
          'Comfortable reading live data and wiring diagrams.',
        ],
      ),
      role(
        'Automotive Service Mechanic',
        'Vehicle Lift',
        'perform scheduled service and mechanical repairs using safe lift and support procedures',
        [
          'Experience servicing light commercial vehicles.',
          'Can follow manufacturer torque and inspection procedures.',
        ],
      ),
      role(
        'Automotive Paint Technician',
        'Automotive Paint Booth',
        'prepare surfaces, mix approved coatings and apply finishes under controlled booth conditions',
        [
          'Experience in vehicle or industrial refinishing.',
          'Understands respiratory protection and paint-film inspection.',
        ],
      ),
      role(
        'Torque Tool Calibration Technician',
        'Torque-Controlled Assembly Tool',
        'verify torque tools and investigate assembly deviations from traceable records',
        [
          'Experience with calibrated torque tools or metrology.',
          'Can maintain calibration logs and quarantine out-of-tolerance tools.',
        ],
      ),
      role(
        'Robotic Weld Cell Operator',
        'Robotic Welding Cell',
        'load component fixtures and verify weld samples on chassis-bracket production runs',
        [
          'Experience with robotic welding production cells.',
          'Can identify fixture errors and report weld defects.',
        ],
      ),
      role(
        'CNC Component Machinist',
        'CNC Lathe',
        'machine shafts and bushings used in vehicle sub-assemblies',
        [
          'Experience operating CNC lathes.',
          'Can measure diameters and maintain tool offsets.',
        ],
      ),
      role(
        'Automotive Fabricator',
        'MIG Welder',
        'repair and fabricate brackets and service fixtures for fleet component assemblies',
        [
          'MIG/MAG welding experience on mild steel.',
          'Can read fabrication drawings and maintain safe hot-work controls.',
        ],
      ),
      role(
        'Vehicle Electrical Technician',
        'Engine Diagnostic Scanner',
        'diagnose charging, sensor and electronic-control faults on commercial vehicles',
        [
          'Industrial or automotive electrical qualification.',
          'Can isolate circuits and follow electrical safety procedures.',
        ],
      ),
      role(
        'Production Line Electrician',
        'PLC-Controlled Production Line',
        'restore line availability by diagnosing PLC inputs, sensors and drive faults',
        [
          'At least 3 years in industrial controls maintenance.',
          'Can read ladder logic diagnostics and electrical drawings.',
        ],
      ),
      role(
        'Paint Booth Maintenance Technician',
        'Air Handling Unit',
        'maintain booth airflow, filter condition and temperature control for coating quality',
        [
          'Experience with HVAC or paint-booth maintenance.',
          'Can verify airflow and complete filter change records.',
        ],
      ),
      role(
        'Automotive Parts Press Operator',
        'Power Press',
        'stamp service brackets and verify part dimensions during controlled production runs',
        [
          'Press-shop experience and safety training.',
          'Can inspect dies and report abnormal press behavior.',
        ],
      ),
      role(
        'Assembly Quality Technician',
        'Machine Vision Inspection System',
        'verify connector presence, fastener completion and component orientation at inspection stations',
        [
          'Experience with automotive quality checks.',
          'Can follow reaction plans and record defect evidence.',
        ],
      ),
      role(
        'Fleet Equipment Mechanic',
        'Excavator',
        'service company support vehicles and workshop equipment according to preventive schedules',
        [
          'Heavy equipment or commercial vehicle maintenance experience.',
          'Can use service documentation and parts records.',
        ],
      ),
    ],
  },
  {
    name: 'Harvest Gate Foods',
    domain: 'harvestgate.com',
    industry: 'FOOD_BEVERAGE',
    country: 'Egypt',
    city: 'Giza',
    address: 'Industrial Area, Abu Rawash, Giza',
    phone: '+20 2 3850 4400',
    description:
      'A fictional food producer making shelf-stable sauces and prepared ingredients for regional retailers. The plant combines hygienic mixing, thermal processing, filling, cold storage and packaging.',
    specialties: [
      'Sauces and condiments',
      'Thermal processing',
      'Food packaging',
    ],
    website: 'https://harvestgate.example.com',
    foundedYear: 2016,
    size: '51–200',
    salaryCurrency: 'EGP',
    salaryBase: 15000,
    workContext:
      'hygienic production of shelf-stable sauces and prepared foods',
    roles: [
      role(
        'Industrial Mixing Operator',
        'Industrial Mixing Kettle',
        'prepare recipe batches and verify mixing time, temperature and ingredient traceability',
        [
          'Experience in food production or batch processing.',
          'Can follow recipe sheets and hygienic changeover steps.',
        ],
      ),
      role(
        'Dough and Paste Mixer Operator',
        'Dough Kneader',
        'control mixing consistency and load sequence for thick food preparations',
        [
          'Experience operating industrial mixers.',
          'Understands allergen segregation and cleaning records.',
        ],
      ),
      role(
        'Pasteurization Technician',
        'Continuous Pasteurizer',
        'monitor flow, temperature and holding time to meet validated thermal-processing limits',
        [
          'Experience with pasteurizers or thermal food processing.',
          'Can complete critical-limit and calibration records.',
        ],
      ),
      role(
        'Filling Line Operator',
        'Rotary Filling Machine',
        'set fill volume and cap checks while maintaining product and packaging code traceability',
        [
          'Experience with liquid filling equipment.',
          'Can perform start-up checks and routine weight verification.',
        ],
      ),
      role(
        'Food Slicing Machine Operator',
        'Industrial Slicer',
        'produce consistent portions while maintaining blade guarding and sanitation controls',
        [
          'Experience with food slicing or portioning equipment.',
          'Strong sanitation and safe blade-handling habits.',
        ],
      ),
      role(
        'Cold Store Equipment Technician',
        'Spiral Freezer',
        'monitor freezer operation and troubleshoot airflow or conveyor issues during production',
        [
          'Experience in industrial refrigeration or frozen food plants.',
          'Can log temperatures and escalate alarm conditions.',
        ],
      ),
      role(
        'Food Packaging Operator',
        'Vertical Form Fill Seal Machine',
        'set film registration, seal temperature and pack date coding for sauce sachets',
        [
          'Experience with vertical packaging machinery.',
          'Can inspect seals and verify packaging artwork and codes.',
        ],
      ),
      role(
        'Carton Line Technician',
        'Carton Erector and Sealer',
        'maintain carton squareness, adhesive quality and case-count accuracy on dispatch lines',
        [
          'Experience with case-packing equipment.',
          'Can troubleshoot jams and inspect adhesive application.',
        ],
      ),
      role(
        'Labeling Machine Operator',
        'Labeling Machine',
        'set label position and lot-code verification for finished-product formats',
        [
          'Experience with labeling and date-coding equipment.',
          'Can follow product changeover and reconciliation procedures.',
        ],
      ),
      role(
        'Food Plant Electrician',
        'PLC-Controlled Production Line',
        'diagnose line sensors, motor starters and safety interlocks in hygienic production areas',
        [
          'Industrial electrical qualification.',
          'Experience in food plants and safe isolation procedures.',
        ],
      ),
      role(
        'Process Pump Mechanic',
        'Centrifugal Process Pump',
        'maintain hygienic product-transfer pumps and verify seals after cleaning cycles',
        [
          'Experience with sanitary pumps and pipework.',
          'Can identify seal wear and perform clean reassembly.',
        ],
      ),
      role(
        'Food Thermal Utility Operator',
        'Continuous Pasteurizer',
        'monitor thermal utility readings and coordinate heat availability for food production',
        [
          'Experience with industrial thermal processing.',
          'Understands validated limits and logbook controls.',
        ],
      ),
      role(
        'Food Quality Line Inspector',
        'Machine Vision Inspection System',
        'review fill levels, closure presence and packaging defects using documented sampling plans',
        [
          'Experience in food manufacturing quality.',
          'Can hold product and complete non-conformance records.',
        ],
      ),
      role(
        'Packaging Maintenance Technician',
        'Industrial Screw Compressor',
        'maintain compressed-air supply and pneumatic devices on filling and packing equipment',
        [
          'Experience maintaining compressors and pneumatics.',
          'Can perform leak checks and planned service tasks.',
        ],
      ),
      role(
        'Production Shift Technician',
        'Air Handling Unit',
        'coordinate line readiness, sanitation release and equipment handover for a production shift',
        [
          'At least 4 years in food production operations.',
          'Can coordinate operators and review line performance data.',
        ],
      ),
    ],
  },
  {
    name: 'PalmArc Packaging Works',
    domain: 'palmarc.com',
    industry: 'PAPER_PACKAGING',
    country: 'Jordan',
    city: 'Amman',
    address: 'King Abdullah II Industrial Estate, Sahab, Amman',
    phone: '+962 6 402 7100',
    description:
      'A fictional paper packaging converter producing printed cartons and corrugated cases for food, household and industrial customers. The site operates converting, printing, gluing and dispatch lines.',
    specialties: ['Corrugated packaging', 'Carton converting', 'Printed cases'],
    website: 'https://palmarc.example.com',
    foundedYear: 2005,
    size: '51–200',
    salaryCurrency: 'JOD',
    salaryBase: 550,
    workContext:
      'printed cartons and corrugated packaging for regional manufacturers',
    roles: [
      role(
        'Vertical Packaging Line Operator',
        'Vertical Form Fill Seal Machine',
        'set film paths, sealing jaws and forming tubes for customer-specific pack formats',
        [
          'Experience with form-fill-seal packaging.',
          'Can check seals, registration and material roll setup.',
        ],
      ),
      role(
        'Carton Erector Technician',
        'Carton Erector and Sealer',
        'maintain case forming and sealing quality across changing carton dimensions',
        [
          'Experience with carton forming machinery.',
          'Can set guides and diagnose glue or tape feed issues.',
        ],
      ),
      role(
        'Shrink Packaging Operator',
        'Shrink Wrap Machine',
        'control film tension and tunnel conditions to deliver stable multipack presentation',
        [
          'Experience in secondary packaging lines.',
          'Can check film tracking and safe tunnel temperatures.',
        ],
      ),
      role(
        'Pallet Wrapping Operator',
        'Pallet Stretch Wrapper',
        'prepare stable finished pallets and maintain stretch settings for dispatch handling',
        [
          'Warehouse or packaging line experience.',
          'Can confirm pallet patterns and wrap integrity.',
        ],
      ),
      role(
        'Corrugated Flexo Operator',
        'Corrugated Board Flexo Folder Gluer',
        'set print registration, scoring and glue application for corrugated case orders',
        [
          'Experience operating corrugated flexo folder gluers.',
          'Can manage color, registration and glue quality checks.',
        ],
      ),
      role(
        'Label Application Technician',
        'Labeling Machine',
        'set label position and verify product identification and barcode readability',
        [
          'Experience on labeling equipment.',
          'Can confirm label data and perform first-off checks.',
        ],
      ),
      role(
        'Offset Printing Operator',
        'Offset Printer',
        'run printed carton sheets and maintain color density, registration and press cleanliness',
        [
          'At least 2 years in offset printing.',
          'Can perform make-ready and use densitometer readings.',
        ],
      ),
      role(
        'Paper Cutter Operator',
        'Paper Guillotine Cutter',
        'cut board and paper stacks to job dimensions using approved cutting programs',
        [
          'Experience with programmable guillotine cutters.',
          'Understands clamp pressure and guarding requirements.',
        ],
      ),
      role(
        'Lamination Line Operator',
        'Laminating Machine',
        'apply protective film to printed sheets while controlling temperature, pressure and bond quality',
        [
          'Experience in print finishing or lamination.',
          'Can inspect bubbles, curl and adhesion.',
        ],
      ),
      role(
        'Folder Gluer Mechanic',
        'Carton Erector and Sealer',
        'maintain folding, glue delivery and compression sections on carton finishing equipment',
        [
          'Mechanical maintenance in print or converting.',
          'Can identify wear and verify setup against job samples.',
        ],
      ),
      role(
        'Packaging Plant Electrician',
        'PLC-Controlled Production Line',
        'restore converting-line operation by troubleshooting sensors, drives and safety circuits',
        [
          'Industrial electrical experience.',
          'Can work from wiring diagrams and fault logs.',
        ],
      ),
      role(
        'Air System Maintenance Technician',
        'Industrial Screw Compressor',
        'service compressed-air treatment and distribution used by printing and converting machines',
        [
          'Experience with industrial compressors and dryers.',
          'Can log dew point and pressure readings.',
        ],
      ),
      role(
        'Packaging Quality Inspector',
        'Machine Vision Inspection System',
        'inspect print registration, glue joints and barcode presence against customer specifications',
        [
          'Experience in packaging quality assurance.',
          'Can use defect samples and record lot disposition.',
        ],
      ),
      role(
        'Paper Handling Equipment Operator',
        'Belt Conveyor System',
        'maintain sheet and case flow between converting cells and packing stations',
        [
          'Experience with conveyor-based production.',
          'Can detect belt mistracking and clear jams safely.',
        ],
      ),
      role(
        'Print Shift Supervisor',
        'Flexographic Printing Press',
        'coordinate make-ready, ink preparation and changeovers across a print production shift',
        [
          'At least 5 years in printing or packaging operations.',
          'Can review waste, downtime and color-quality records.',
        ],
      ),
    ],
  },
  {
    name: 'BrightType Print House',
    domain: 'brighttype.com',
    industry: 'PRINTING',
    country: 'Egypt',
    city: 'Alexandria',
    address: 'Borg El Arab Industrial City, Alexandria',
    phone: '+20 3 459 6100',
    description:
      'A fictional commercial printer producing labels, brochures and short-run packaging for local businesses. Its production floor combines offset and digital presses with cutting, binding and finishing equipment.',
    specialties: [
      'Commercial printing',
      'Labels and collateral',
      'Print finishing',
    ],
    website: 'https://brighttype.example.com',
    foundedYear: 2012,
    size: '11–50',
    salaryCurrency: 'EGP',
    salaryBase: 14000,
    workContext: 'commercial print orders, labels and short-run packaging',
    roles: [
      role(
        'Offset Press Operator',
        'Offset Printer',
        'prepare plates and maintain registration and color consistency across multi-page print runs',
        [
          'Experience operating sheet-fed offset presses.',
          'Can complete make-ready and first-sheet approval.',
        ],
      ),
      role(
        'Flexographic Press Operator',
        'Flexographic Printing Press',
        'run label and flexible packaging jobs while checking ink laydown and registration',
        [
          'Experience in flexographic printing.',
          'Can prepare anilox, plates and ink viscosity checks.',
        ],
      ),
      role(
        'Digital Press Technician',
        'Digital Printer',
        'prepare digital jobs, calibrate output and resolve print-quality issues on short runs',
        [
          'Experience with production digital presses.',
          'Can follow color calibration and finishing instructions.',
        ],
      ),
      role(
        'Guillotine Cutter Operator',
        'Paper Guillotine Cutter',
        'trim printed sheets to final size and keep job identity intact through finishing',
        [
          'Experience with industrial paper cutting.',
          'Can read imposition sheets and maintain safe setup.',
        ],
      ),
      role(
        'Bookbinding Technician',
        'Perfect Binder',
        'set adhesive temperature, milling depth and clamp pressure for durable book blocks',
        [
          'Experience with perfect binding.',
          'Can inspect spine preparation and page pull strength.',
        ],
      ),
      role(
        'Lamination Operator',
        'Laminating Machine',
        'apply matte or gloss film and inspect sheets for bonding defects and curl',
        [
          'Experience with print lamination.',
          'Can set nip pressure and temperature for substrate type.',
        ],
      ),
      role(
        'Print Finishing Operator',
        'Paper Guillotine Cutter',
        'trim short-run display sheets and custom substrates for finishing and assembly',
        [
          'Experience with print finishing or sign production.',
          'Can confirm file scale and safe sheet handling.',
        ],
      ),
      role(
        'Packaging Print Operator',
        'Corrugated Board Flexo Folder Gluer',
        'produce corrugated branded cases and verify print-to-die registration',
        [
          'Experience with flexo packaging print.',
          'Can check score, fold and glue quality.',
        ],
      ),
      role(
        'Label Machine Operator',
        'Labeling Machine',
        'support label finishing and verify roll direction, splice quality and count',
        [
          'Experience with label finishing.',
          'Can read job tickets and maintain roll traceability.',
        ],
      ),
      role(
        'Press Maintenance Mechanic',
        'Industrial Screw Compressor',
        'maintain press-room pneumatic supplies and scheduled mechanical service tasks',
        [
          'Mechanical maintenance experience.',
          'Can diagnose air leaks and plan routine service.',
        ],
      ),
      role(
        'Print Plant Electrician',
        'PLC-Controlled Production Line',
        'troubleshoot electrical and control faults affecting press and finishing uptime',
        [
          'Industrial electrical qualification.',
          'Can read control drawings and use safe isolation.',
        ],
      ),
      role(
        'Color Quality Technician',
        'Machine Vision Inspection System',
        'compare print samples with approved standards and document color or registration defects',
        [
          'Experience with print quality control.',
          'Can use color measurement tools and job standards.',
        ],
      ),
      role(
        'Digital Print Service Technician',
        'Air Handling Unit',
        'maintain environmental and airflow conditions in digital production areas',
        [
          'Experience in print production support or HVAC.',
          'Can log environmental readings and service filters.',
        ],
      ),
      role(
        'Print Shop Shift Lead',
        'Digital Printer',
        'schedule press work, manage job handoff and address customer-critical production issues',
        [
          'At least 4 years in commercial print production.',
          'Can balance deadlines, materials and quality checks.',
        ],
      ),
      role(
        'Plate and Prepress Technician',
        'Offset Printer',
        'prepare plate data and verify press-ready files for repeatable offset production',
        [
          'Experience in prepress or printing production.',
          'Can follow file, plate and job-control procedures.',
        ],
      ),
    ],
  },
  {
    name: 'PolyMosaic Resins',
    domain: 'polymosaic.com',
    industry: 'PLASTICS_RUBBER',
    country: 'Egypt',
    city: '6th of October',
    address: 'Industrial Zone 3, 6th of October City',
    phone: '+20 2 3820 5900',
    description:
      'A fictional plastics processor manufacturing molded housings, closures and technical polymer components. The plant combines injection, extrusion, blow molding and recycling with structured mold and material control.',
    specialties: [
      'Injection molded components',
      'Polymer extrusion',
      'Recycled resin',
    ],
    website: 'https://polymosaic.example.com',
    foundedYear: 2010,
    size: '51–200',
    salaryCurrency: 'EGP',
    salaryBase: 15500,
    workContext: 'molded polymer components and recycled resin processing',
    roles: [
      role(
        'Injection Molding Operator',
        'Hydraulic Injection Molding',
        'set approved mold and process parameters and verify part dimensions at startup',
        [
          'Experience with injection molding production.',
          'Can identify short shots, flash and molding variation.',
        ],
      ),
      role(
        'Blow Molding Technician',
        'Blow Molding Machine',
        'monitor parison control, cooling and trimming for consistent container production',
        [
          'Experience with extrusion or injection blow molding.',
          'Can perform dimensional and leak checks.',
        ],
      ),
      role(
        'Extrusion Line Operator',
        'Twin-Screw Extruder',
        'control feed, screw speed and melt temperature during polymer compounding runs',
        [
          'Experience with polymer extrusion.',
          'Understands resin drying, lot traceability and process logs.',
        ],
      ),
      role(
        'Thermoforming Machine Operator',
        'Thermoforming Machine',
        'set sheet heating and forming cycles for repeatable molded trays and covers',
        [
          'Experience operating thermoforming equipment.',
          'Can check trim quality and tool temperature.',
        ],
      ),
      role(
        'Rubber Compression Press Operator',
        'Rubber Compression Molding Press',
        'load compounds and operate press cycles to meet cure and dimensional requirements',
        [
          'Experience with rubber molding or press operation.',
          'Can follow compound handling and cure-time controls.',
        ],
      ),
      role(
        'Plastic Recycling Technician',
        'Plastic Granulator',
        'segregate and granulate approved polymer scrap while preventing material contamination',
        [
          'Experience in plastics recycling or material preparation.',
          'Can identify resin codes and maintain housekeeping.',
        ],
      ),
      role(
        'Mold Change Technician',
        'Power Press',
        'support safe changeover and alignment of tooling used for polymer production cells',
        [
          'Experience with mold or die changeovers.',
          'Can use lifting plans and verify clamp condition.',
        ],
      ),
      role(
        'Molded Parts Quality Inspector',
        'Machine Vision Inspection System',
        'inspect molded components for flash, sink, color and dimensional defects',
        [
          'Experience in plastics quality inspection.',
          'Can use gauges and maintain lot-level records.',
        ],
      ),
      role(
        'Polymer Plant Electrician',
        'PLC-Controlled Production Line',
        'diagnose heater, thermocouple and drive faults across extrusion and molding lines',
        [
          'Industrial electrical experience in plastics processing.',
          'Can interpret temperature zones and control alarms.',
        ],
      ),
      role(
        'Hydraulic Molding Technician',
        'Hydraulic Injection Molding',
        'maintain hydraulic systems and guarding on press and molding equipment',
        [
          'Experience with industrial hydraulics.',
          'Can check pressure, leakage and mechanical safety.',
        ],
      ),
      role(
        'Resin Transfer Pump Mechanic',
        'Centrifugal Process Pump',
        'maintain cooling and process-fluid pumps supporting mold temperature systems',
        [
          'Mechanical maintenance background.',
          'Can inspect seals, bearings and flow conditions.',
        ],
      ),
      role(
        'Compressed Air Technician',
        'Industrial Screw Compressor',
        'maintain plant air supply used by blow molding and automated take-off systems',
        [
          'Experience maintaining compressors and dryers.',
          'Can complete service and leak records.',
        ],
      ),
      role(
        'Plastics Shift Supervisor',
        'Hydraulic Injection Molding',
        'coordinate mold schedule, material readiness and first-off approval across the shift',
        [
          'At least 5 years in molding operations.',
          'Can review scrap, cycle time and production yield.',
        ],
      ),
      role(
        'Extrusion Process Technician',
        'Twin-Screw Extruder',
        'adjust process conditions to stabilize output and meet pellet quality requirements',
        [
          'Experience with compounding or extrusion process control.',
          'Can analyze melt and throughput trends.',
        ],
      ),
      role(
        'Packaging Cell Operator',
        'Vertical Form Fill Seal Machine',
        'pack molded components with correct labeling and quantity controls for customer shipment',
        [
          'Experience in production packing.',
          'Can verify labels, counts and traceability documents.',
        ],
      ),
    ],
  },
  {
    name: 'ForgeSpan Metal Industries',
    domain: 'forgespan.com',
    industry: 'METALWORKING',
    country: 'Oman',
    city: 'Sohar',
    address: 'Sohar Industrial Estate, Block 5, Sohar',
    phone: '+968 26 841 700',
    description:
      'A fictional metal fabrication company supplying welded frames, machined parts and formed components to infrastructure and equipment customers. Production includes CNC cutting, forming, welding and inspection.',
    specialties: ['Metal fabrication', 'Welded frames', 'Machined components'],
    website: 'https://forgespan.example.com',
    foundedYear: 2001,
    size: '201–500',
    salaryCurrency: 'OMR',
    salaryBase: 500,
    workContext: 'fabricated steel structures and precision metal components',
    roles: [
      role(
        'CNC Milling Machinist',
        'CNC Milling Machine',
        'machine fixture plates and structural interfaces from approved manufacturing drawings',
        [
          'At least 3 years in CNC milling.',
          'Can set work offsets and verify critical dimensions.',
        ],
      ),
      role(
        'CNC Turning Machinist',
        'CNC Lathe',
        'produce pins, rollers and shafts with documented in-process measurements',
        [
          'Experience with CNC turning.',
          'Can select tooling and manage insert wear.',
        ],
      ),
      role(
        'Laser Cutting Operator',
        'Fiber Laser Cutter',
        'nest and cut structural plates while controlling kerf, heat input and part identification',
        [
          'Experience with industrial laser cutting.',
          'Can verify cut quality and material certificates.',
        ],
      ),
      role(
        'Press Brake Technician',
        'Hydraulic Press Brake',
        'form frames and brackets to the approved bend sequence and drawing dimensions',
        [
          'Experience with CNC press brakes.',
          'Can interpret bend tables and inspect angles.',
        ],
      ),
      role(
        'Metal Shear Operator',
        'Hydraulic Shearing Machine',
        'prepare plate blanks and maintain edge quality for downstream fabrication',
        [
          'Experience with plate shearing.',
          'Can select safe handling methods for sheet stock.',
        ],
      ),
      role(
        'Plate Rolling Specialist',
        'Plate Rolling Machine',
        'roll shell and duct sections to the required radius and fit-up tolerance',
        [
          'Experience with plate rolls and heavy plate.',
          'Can measure diameters and plan safe loading.',
        ],
      ),
      role(
        'MIG/MAG Production Welder',
        'MIG Welder',
        'weld structural assemblies in the approved sequence and complete visual checks',
        [
          'Production welding experience on structural steel.',
          'Can set parameters and identify porosity or undercut.',
        ],
      ),
      role(
        'TIG Fabrication Welder',
        'TIG Welder',
        'weld stainless process components and repair assemblies requiring controlled heat input',
        [
          'TIG welding experience on stainless steel.',
          'Can prepare joints and control distortion.',
        ],
      ),
      role(
        'SMAW Site Welder',
        'Shielded Metal Arc Welding Set',
        'perform repair and structural welds under approved hot-work permits',
        [
          'SMAW experience in fabrication or site maintenance.',
          'Can select electrodes and follow permit controls.',
        ],
      ),
      role(
        'Submerged Arc Welder',
        'Submerged Arc Welding System',
        'produce long seam welds while checking flux recovery and joint preparation',
        [
          'Experience with submerged arc systems.',
          'Can verify fit-up and weld bead consistency.',
        ],
      ),
      role(
        'Robotic Welding Cell Technician',
        'Robotic Welding Cell',
        'set fixtures and validate program revision before automated production runs',
        [
          'Experience supporting robotic welding cells.',
          'Can follow teach-mode access and recovery procedures.',
        ],
      ),
      role(
        'Welding Quality Inspector',
        'Machine Vision Inspection System',
        'record weld visual findings and route nonconforming assemblies for disposition',
        [
          'Experience in weld inspection or fabrication quality.',
          'Can read weld symbols and inspection plans.',
        ],
      ),
      role(
        'Fabrication Electrical Technician',
        'Medium-Voltage Switchgear',
        'support electrical isolation and maintenance of shop distribution and welding supply circuits',
        [
          'Industrial electrical qualification.',
          'Experience with safe switching and permit documentation.',
        ],
      ),
      role(
        'Hydraulic Maintenance Mechanic',
        'Hydraulic Press Brake',
        'maintain cylinders, pumps and hydraulic controls on fabrication equipment',
        [
          'At least 3 years in hydraulic machinery maintenance.',
          'Can read hydraulic schematics and document repairs.',
        ],
      ),
      role(
        'Metal Shop Shift Supervisor',
        'CNC Lathe',
        'coordinate machining, fabrication priorities and quality handoff across production teams',
        [
          'At least 5 years in metal manufacturing.',
          'Experience leading shift schedules and safety reviews.',
        ],
      ),
    ],
  },
  {
    name: 'Oakline Furniture Manufacturing',
    domain: 'oakline.com',
    industry: 'WOOD_FURNITURE',
    country: 'Saudi Arabia',
    city: 'Jeddah',
    address: 'Al Khumrah Industrial Area, Jeddah',
    phone: '+966 12 641 8200',
    description:
      'A fictional furniture producer making commercial casework, cabinetry and fitted interiors. Its factory combines panel sizing, CNC nesting, edge finishing, sanding and assembly with controlled material planning.',
    specialties: ['Commercial furniture', 'Cabinetry', 'Fitted interiors'],
    website: 'https://oakline.example.com',
    foundedYear: 2007,
    size: '51–200',
    salaryCurrency: 'SAR',
    salaryBase: 4700,
    workContext:
      'commercial cabinetry, furniture panels and fitted interior assemblies',
    roles: [
      role(
        'CNC Nesting Operator',
        'CNC Panel Nesting Machine',
        'load sheet layouts, verify tooling and machine cabinet components from released programs',
        [
          'Experience with CNC nesting routers.',
          'Can check vacuum hold-down and tool length offsets.',
        ],
      ),
      role(
        'Panel Saw Operator',
        'Panel Saw',
        'size board stock accurately and preserve part labels through each production batch',
        [
          'Experience with panel saws in furniture production.',
          'Can read cut lists and handle large sheets safely.',
        ],
      ),
      role(
        'Edge Banding Technician',
        'Edge Banding Machine',
        'set glue, feed speed and trimming units for clean cabinet edge finishing',
        [
          'Experience with automatic edge banders.',
          'Can inspect bond quality and perform tool adjustment.',
        ],
      ),
      role(
        'Wide-Belt Sander Operator',
        'Wide-Belt Sander',
        'finish panels to specified thickness and surface grade before coating or assembly',
        [
          'Experience with wide-belt sanding.',
          'Can select abrasive sequence and maintain dust controls.',
        ],
      ),
      role(
        'Wood Planer and Moulder Operator',
        'Automatic Planer and Moulder',
        'produce consistent timber sections and profiles against shop drawings',
        [
          'Experience operating planers or moulders.',
          'Can set knives, fences and feed rollers safely.',
        ],
      ),
      role(
        'Wood CNC Maintenance Technician',
        'CNC Panel Nesting Machine',
        'maintain router spindles, vacuum systems and extraction equipment on panel lines',
        [
          'Mechanical or mechatronics maintenance experience.',
          'Can diagnose spindle, bearing and vacuum faults.',
        ],
      ),
      role(
        'Furniture Assembly Technician',
        'Torque-Controlled Assembly Tool',
        'assemble fittings and hardware to work instructions while protecting finished surfaces',
        [
          'Experience assembling furniture or cabinetry.',
          'Can use torque-controlled tools and verify hardware kits.',
        ],
      ),
      role(
        'Furniture Line Electrician',
        'PLC-Controlled Production Line',
        'troubleshoot sensors, drives and control circuits on panel processing lines',
        [
          'Industrial electrical experience.',
          'Can work from schematics and follow lockout procedures.',
        ],
      ),
      role(
        'Dust Extraction Technician',
        'Industrial Screw Compressor',
        'inspect extraction and pneumatic services supporting woodworking machinery',
        [
          'Experience with industrial air or extraction systems.',
          'Can identify leaks and filter loading.',
        ],
      ),
      role(
        'Furniture Quality Inspector',
        'Machine Vision Inspection System',
        'check panel dimensions, edge finish and hardware placement against customer drawings',
        [
          'Experience in furniture or joinery quality.',
          'Can use measuring tools and record defect disposition.',
        ],
      ),
      role(
        'Wood Finishing Line Operator',
        'Air Handling Unit',
        'prepare controlled airflow and line conditions for furniture coating and curing',
        [
          'Experience in furniture finishing or industrial ventilation.',
          'Can follow coating handling and housekeeping rules.',
        ],
      ),
      role(
        'Timber Cutting Technician',
        'CNC Milling Machine',
        'prepare custom joinery features and routing details to approved component drawings',
        [
          'Experience with CNC woodworking or machining.',
          'Can verify program selection and finished dimensions.',
        ],
      ),
      role(
        'Furniture Shift Supervisor',
        'Panel Saw',
        'coordinate panel processing, edge banding and kit completion to daily dispatch priorities',
        [
          'At least 4 years in furniture manufacturing.',
          'Can plan labor and review rework and yield.',
        ],
      ),
      role(
        'Material Handling Operator',
        'Belt Conveyor System',
        'move panel kits and finished parts between cells while protecting part identification',
        [
          'Experience in manufacturing material handling.',
          'Can operate safely and keep work orders traceable.',
        ],
      ),
      role(
        'Finishing Equipment Mechanic',
        'Wide-Belt Sander',
        'maintain abrasive heads, conveyors and thickness control for sanding equipment',
        [
          'Mechanical maintenance background.',
          'Can inspect alignment, rollers and dust extraction condition.',
        ],
      ),
    ],
  },
];


export const employerPeople: Array<{
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'HIRING_MANAGER' | 'STAFF';
}> = [
  { firstName: 'ahmed', lastName: 'Hassan', role: 'ADMIN' },
  { firstName: 'mariam', lastName: 'Nabil', role: 'HIRING_MANAGER' },
  { firstName: 'omar', lastName: 'Farouk', role: 'STAFF' },
];

