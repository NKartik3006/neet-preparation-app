export interface Chapter {
  id: number;
  subject_id: number;
  name: string;
  class: 'Class 11' | 'Class 12';
  total_questions: number;
}

export interface Subject {
  id: number;
  name: string;
}

export const SUBJECTS: Subject[] = [
  { id: 1, name: 'Physics' },
  { id: 2, name: 'Chemistry' },
  { id: 3, name: 'Biology' }
];

export const CHAPTERS: Chapter[] = [
  // ==================== PHYSICS (subject_id: 1) ====================
  // Class 11 Physics (15 chapters)
  { id: 1, subject_id: 1, name: 'Physical World', class: 'Class 11', total_questions: 135 },
  { id: 2, subject_id: 1, name: 'Units and Measurements', class: 'Class 11', total_questions: 135 },
  { id: 3, subject_id: 1, name: 'Motion in a Straight Line', class: 'Class 11', total_questions: 135 },
  { id: 4, subject_id: 1, name: 'Motion in a Plane', class: 'Class 11', total_questions: 135 },
  { id: 5, subject_id: 1, name: 'Laws of Motion', class: 'Class 11', total_questions: 135 },
  { id: 6, subject_id: 1, name: 'Work, Energy and Power', class: 'Class 11', total_questions: 135 },
  { id: 7, subject_id: 1, name: 'System of Particles and Rotational Motion', class: 'Class 11', total_questions: 135 },
  { id: 8, subject_id: 1, name: 'Gravitation', class: 'Class 11', total_questions: 135 },
  { id: 9, subject_id: 1, name: 'Mechanical Properties of Solids', class: 'Class 11', total_questions: 135 },
  { id: 10, subject_id: 1, name: 'Mechanical Properties of Fluids', class: 'Class 11', total_questions: 135 },
  { id: 11, subject_id: 1, name: 'Thermal Properties of Matter', class: 'Class 11', total_questions: 135 },
  { id: 12, subject_id: 1, name: 'Thermodynamics', class: 'Class 11', total_questions: 135 },
  { id: 13, subject_id: 1, name: 'Kinetic Theory', class: 'Class 11', total_questions: 135 },
  { id: 14, subject_id: 1, name: 'Oscillations', class: 'Class 11', total_questions: 135 },
  { id: 15, subject_id: 1, name: 'Waves', class: 'Class 11', total_questions: 135 },
  // Class 12 Physics (14 chapters)
  { id: 16, subject_id: 1, name: 'Electric Charges and Fields', class: 'Class 12', total_questions: 135 },
  { id: 17, subject_id: 1, name: 'Electrostatic Potential and Capacitance', class: 'Class 12', total_questions: 135 },
  { id: 18, subject_id: 1, name: 'Current Electricity', class: 'Class 12', total_questions: 135 },
  { id: 19, subject_id: 1, name: 'Moving Charges and Magnetism', class: 'Class 12', total_questions: 135 },
  { id: 20, subject_id: 1, name: 'Magnetism and Matter', class: 'Class 12', total_questions: 135 },
  { id: 21, subject_id: 1, name: 'Electromagnetic Induction', class: 'Class 12', total_questions: 135 },
  { id: 22, subject_id: 1, name: 'Alternating Current', class: 'Class 12', total_questions: 135 },
  { id: 23, subject_id: 1, name: 'Electromagnetic Waves', class: 'Class 12', total_questions: 135 },
  { id: 24, subject_id: 1, name: 'Ray Optics and Optical Instruments', class: 'Class 12', total_questions: 135 },
  { id: 25, subject_id: 1, name: 'Wave Optics', class: 'Class 12', total_questions: 135 },
  { id: 26, subject_id: 1, name: 'Dual Nature of Radiation and Matter', class: 'Class 12', total_questions: 135 },
  { id: 27, subject_id: 1, name: 'Atoms', class: 'Class 12', total_questions: 135 },
  { id: 28, subject_id: 1, name: 'Nuclei', class: 'Class 12', total_questions: 135 },
  { id: 29, subject_id: 1, name: 'Semiconductor Electronics', class: 'Class 12', total_questions: 135 },

  // ==================== CHEMISTRY (subject_id: 2) ====================
  // Class 11 Chemistry (14 chapters)
  { id: 30, subject_id: 2, name: 'Some Basic Concepts of Chemistry', class: 'Class 11', total_questions: 135 },
  { id: 31, subject_id: 2, name: 'Structure of Atom', class: 'Class 11', total_questions: 135 },
  { id: 32, subject_id: 2, name: 'Classification of Elements and Periodicity in Properties', class: 'Class 11', total_questions: 135 },
  { id: 33, subject_id: 2, name: 'Chemical Bonding and Molecular Structure', class: 'Class 11', total_questions: 135 },
  { id: 34, subject_id: 2, name: 'States of Matter', class: 'Class 11', total_questions: 135 },
  { id: 35, subject_id: 2, name: 'Chemical Thermodynamics', class: 'Class 11', total_questions: 135 },
  { id: 36, subject_id: 2, name: 'Equilibrium', class: 'Class 11', total_questions: 135 },
  { id: 37, subject_id: 2, name: 'Redox Reactions', class: 'Class 11', total_questions: 135 },
  { id: 38, subject_id: 2, name: 'Hydrogen', class: 'Class 11', total_questions: 135 },
  { id: 39, subject_id: 2, name: 's-Block Elements', class: 'Class 11', total_questions: 135 },
  { id: 40, subject_id: 2, name: 'p-Block Elements (Class 11)', class: 'Class 11', total_questions: 135 },
  { id: 41, subject_id: 2, name: 'Organic Chemistry - Some Basic Principles and Techniques', class: 'Class 11', total_questions: 135 },
  { id: 42, subject_id: 2, name: 'Hydrocarbons', class: 'Class 11', total_questions: 135 },
  { id: 43, subject_id: 2, name: 'Environmental Chemistry', class: 'Class 11', total_questions: 135 },
  // Class 12 Chemistry (16 chapters)
  { id: 44, subject_id: 2, name: 'Solid State', class: 'Class 12', total_questions: 135 },
  { id: 45, subject_id: 2, name: 'Solutions', class: 'Class 12', total_questions: 135 },
  { id: 46, subject_id: 2, name: 'Electrochemistry', class: 'Class 12', total_questions: 135 },
  { id: 47, subject_id: 2, name: 'Chemical Kinetics', class: 'Class 12', total_questions: 135 },
  { id: 48, subject_id: 2, name: 'Surface Chemistry', class: 'Class 12', total_questions: 135 },
  { id: 49, subject_id: 2, name: 'General Principles and Processes of Isolation of Elements', class: 'Class 12', total_questions: 135 },
  { id: 50, subject_id: 2, name: 'p-Block Elements (Class 12)', class: 'Class 12', total_questions: 135 },
  { id: 51, subject_id: 2, name: 'd- and f-Block Elements', class: 'Class 12', total_questions: 135 },
  { id: 52, subject_id: 2, name: 'Coordination Compounds', class: 'Class 12', total_questions: 135 },
  { id: 53, subject_id: 2, name: 'Haloalkanes and Haloarenes', class: 'Class 12', total_questions: 135 },
  { id: 54, subject_id: 2, name: 'Alcohols, Phenols and Ethers', class: 'Class 12', total_questions: 135 },
  { id: 55, subject_id: 2, name: 'Aldehydes, Ketones and Carboxylic Acids', class: 'Class 12', total_questions: 135 },
  { id: 56, subject_id: 2, name: 'Amines', class: 'Class 12', total_questions: 135 },
  { id: 57, subject_id: 2, name: 'Biomolecules', class: 'Class 12', total_questions: 135 },
  { id: 58, subject_id: 2, name: 'Polymers', class: 'Class 12', total_questions: 135 },
  { id: 59, subject_id: 2, name: 'Chemistry in Everyday Life', class: 'Class 12', total_questions: 135 },

  // ==================== BIOLOGY (subject_id: 3) ====================
  // Class 11 Biology (22 chapters)
  { id: 60, subject_id: 3, name: 'The Living World', class: 'Class 11', total_questions: 135 },
  { id: 61, subject_id: 3, name: 'Biological Classification', class: 'Class 11', total_questions: 135 },
  { id: 62, subject_id: 3, name: 'Plant Kingdom', class: 'Class 11', total_questions: 135 },
  { id: 63, subject_id: 3, name: 'Animal Kingdom', class: 'Class 11', total_questions: 135 },
  { id: 64, subject_id: 3, name: 'Morphology of Flowering Plants', class: 'Class 11', total_questions: 135 },
  { id: 65, subject_id: 3, name: 'Anatomy of Flowering Plants', class: 'Class 11', total_questions: 135 },
  { id: 66, subject_id: 3, name: 'Structural Organisation in Animals', class: 'Class 11', total_questions: 135 },
  { id: 67, subject_id: 3, name: 'Cell: The Unit of Life', class: 'Class 11', total_questions: 135 },
  { id: 68, subject_id: 3, name: 'Biomolecules', class: 'Class 11', total_questions: 135 },
  { id: 69, subject_id: 3, name: 'Cell Cycle and Cell Division', class: 'Class 11', total_questions: 135 },
  { id: 70, subject_id: 3, name: 'Transport in Plants', class: 'Class 11', total_questions: 135 },
  { id: 71, subject_id: 3, name: 'Mineral Nutrition', class: 'Class 11', total_questions: 135 },
  { id: 72, subject_id: 3, name: 'Photosynthesis in Higher Plants', class: 'Class 11', total_questions: 135 },
  { id: 73, subject_id: 3, name: 'Respiration in Plants', class: 'Class 11', total_questions: 135 },
  { id: 74, subject_id: 3, name: 'Plant Growth and Development', class: 'Class 11', total_questions: 135 },
  { id: 75, subject_id: 3, name: 'Digestion and Absorption', class: 'Class 11', total_questions: 135 },
  { id: 76, subject_id: 3, name: 'Breathing and Exchange of Gases', class: 'Class 11', total_questions: 135 },
  { id: 77, subject_id: 3, name: 'Body Fluids and Circulation', class: 'Class 11', total_questions: 135 },
  { id: 78, subject_id: 3, name: 'Excretory Products and Their Elimination', class: 'Class 11', total_questions: 135 },
  { id: 79, subject_id: 3, name: 'Locomotion and Movement', class: 'Class 11', total_questions: 135 },
  { id: 80, subject_id: 3, name: 'Neural Control and Coordination', class: 'Class 11', total_questions: 135 },
  { id: 81, subject_id: 3, name: 'Chemical Coordination and Integration', class: 'Class 11', total_questions: 135 },
  // Class 12 Biology (16 chapters)
  { id: 82, subject_id: 3, name: 'Reproduction in Organisms', class: 'Class 12', total_questions: 135 },
  { id: 83, subject_id: 3, name: 'Sexual Reproduction in Flowering Plants', class: 'Class 12', total_questions: 135 },
  { id: 84, subject_id: 3, name: 'Human Reproduction', class: 'Class 12', total_questions: 135 },
  { id: 85, subject_id: 3, name: 'Reproductive Health', class: 'Class 12', total_questions: 135 },
  { id: 86, subject_id: 3, name: 'Principles of Inheritance and Variation', class: 'Class 12', total_questions: 135 },
  { id: 87, subject_id: 3, name: 'Molecular Basis of Inheritance', class: 'Class 12', total_questions: 135 },
  { id: 88, subject_id: 3, name: 'Evolution', class: 'Class 12', total_questions: 135 },
  { id: 89, subject_id: 3, name: 'Human Health and Disease', class: 'Class 12', total_questions: 135 },
  { id: 90, subject_id: 3, name: 'Strategies for Enhancement in Food Production', class: 'Class 12', total_questions: 135 },
  { id: 91, subject_id: 3, name: 'Microbes in Human Welfare', class: 'Class 12', total_questions: 135 },
  { id: 92, subject_id: 3, name: 'Biotechnology: Principles and Processes', class: 'Class 12', total_questions: 135 },
  { id: 93, subject_id: 3, name: 'Biotechnology and Its Applications', class: 'Class 12', total_questions: 135 },
  { id: 94, subject_id: 3, name: 'Organisms and Populations', class: 'Class 12', total_questions: 135 },
  { id: 95, subject_id: 3, name: 'Ecosystem', class: 'Class 12', total_questions: 135 },
  { id: 96, subject_id: 3, name: 'Biodiversity and Conservation', class: 'Class 12', total_questions: 135 },
  { id: 97, subject_id: 3, name: 'Environmental Issues', class: 'Class 12', total_questions: 135 }
];
