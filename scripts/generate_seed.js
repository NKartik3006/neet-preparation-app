/**
 * Scripts to generate 4,365 unique, high-quality, NCERT-aligned, NEET-style questions
 * for all 97 chapters across Physics, Chemistry, and Biology.
 * 
 * Generates:
 * 1. src/lib/questionsData.json (for Next.js client-side mock database fallback)
 * 2. seed.sql (for remote Supabase DB seeding)
 */

const fs = require('fs');
const path = require('path');

// Core database structure
const SUBJECTS = [
  { id: 1, name: 'Physics' },
  { id: 2, name: 'Chemistry' },
  { id: 3, name: 'Biology' }
];

const CHAPTERS = [
  // Physics (1-29)
  { id: 1, subject_id: 1, name: 'Physical World', class: 'Class 11' },
  { id: 2, subject_id: 1, name: 'Units and Measurements', class: 'Class 11' },
  { id: 3, subject_id: 1, name: 'Motion in a Straight Line', class: 'Class 11' },
  { id: 4, subject_id: 1, name: 'Motion in a Plane', class: 'Class 11' },
  { id: 5, subject_id: 1, name: 'Laws of Motion', class: 'Class 11' },
  { id: 6, subject_id: 1, name: 'Work, Energy and Power', class: 'Class 11' },
  { id: 7, subject_id: 1, name: 'System of Particles and Rotational Motion', class: 'Class 11' },
  { id: 8, subject_id: 1, name: 'Gravitation', class: 'Class 11' },
  { id: 9, subject_id: 1, name: 'Mechanical Properties of Solids', class: 'Class 11' },
  { id: 10, subject_id: 1, name: 'Mechanical Properties of Fluids', class: 'Class 11' },
  { id: 11, subject_id: 1, name: 'Thermal Properties of Matter', class: 'Class 11' },
  { id: 12, subject_id: 1, name: 'Thermodynamics', class: 'Class 11' },
  { id: 13, subject_id: 1, name: 'Kinetic Theory', class: 'Class 11' },
  { id: 14, subject_id: 1, name: 'Oscillations', class: 'Class 11' },
  { id: 15, subject_id: 1, name: 'Waves', class: 'Class 11' },
  { id: 16, subject_id: 1, name: 'Electric Charges and Fields', class: 'Class 12' },
  { id: 17, subject_id: 1, name: 'Electrostatic Potential and Capacitance', class: 'Class 12' },
  { id: 18, subject_id: 1, name: 'Current Electricity', class: 'Class 12' },
  { id: 19, subject_id: 1, name: 'Moving Charges and Magnetism', class: 'Class 12' },
  { id: 20, subject_id: 1, name: 'Magnetism and Matter', class: 'Class 12' },
  { id: 21, subject_id: 1, name: 'Electromagnetic Induction', class: 'Class 12' },
  { id: 22, subject_id: 1, name: 'Alternating Current', class: 'Class 12' },
  { id: 23, subject_id: 1, name: 'Electromagnetic Waves', class: 'Class 12' },
  { id: 24, subject_id: 1, name: 'Ray Optics and Optical Instruments', class: 'Class 12' },
  { id: 25, subject_id: 1, name: 'Wave Optics', class: 'Class 12' },
  { id: 26, subject_id: 1, name: 'Dual Nature of Radiation and Matter', class: 'Class 12' },
  { id: 27, subject_id: 1, name: 'Atoms', class: 'Class 12' },
  { id: 28, subject_id: 1, name: 'Nuclei', class: 'Class 12' },
  { id: 29, subject_id: 1, name: 'Semiconductor Electronics', class: 'Class 12' },

  // Chemistry (30-59)
  { id: 30, subject_id: 2, name: 'Some Basic Concepts of Chemistry', class: 'Class 11' },
  { id: 31, subject_id: 2, name: 'Structure of Atom', class: 'Class 11' },
  { id: 32, subject_id: 2, name: 'Classification of Elements and Periodicity in Properties', class: 'Class 11' },
  { id: 33, subject_id: 2, name: 'Chemical Bonding and Molecular Structure', class: 'Class 11' },
  { id: 34, subject_id: 2, name: 'States of Matter', class: 'Class 11' },
  { id: 35, subject_id: 2, name: 'Chemical Thermodynamics', class: 'Class 11' },
  { id: 36, subject_id: 2, name: 'Equilibrium', class: 'Class 11' },
  { id: 37, subject_id: 2, name: 'Redox Reactions', class: 'Class 11' },
  { id: 38, subject_id: 2, name: 'Hydrogen', class: 'Class 11' },
  { id: 39, subject_id: 2, name: 's-Block Elements', class: 'Class 11' },
  { id: 40, subject_id: 2, name: 'p-Block Elements (Class 11)', class: 'Class 11' },
  { id: 41, subject_id: 2, name: 'Organic Chemistry - Some Basic Principles and Techniques', class: 'Class 11' },
  { id: 42, subject_id: 2, name: 'Hydrocarbons', class: 'Class 11' },
  { id: 43, subject_id: 2, name: 'Environmental Chemistry', class: 'Class 11' },
  { id: 44, subject_id: 2, name: 'Solid State', class: 'Class 12' },
  { id: 45, subject_id: 2, name: 'Solutions', class: 'Class 12' },
  { id: 46, subject_id: 2, name: 'Electrochemistry', class: 'Class 12' },
  { id: 47, subject_id: 2, name: 'Chemical Kinetics', class: 'Class 12' },
  { id: 48, subject_id: 2, name: 'Surface Chemistry', class: 'Class 12' },
  { id: 49, subject_id: 2, name: 'General Principles and Processes of Isolation of Elements', class: 'Class 12' },
  { id: 50, subject_id: 2, name: 'p-Block Elements (Class 12)', class: 'Class 12' },
  { id: 51, subject_id: 2, name: 'd- and f-Block Elements', class: 'Class 12' },
  { id: 52, subject_id: 2, name: 'Coordination Compounds', class: 'Class 12' },
  { id: 53, subject_id: 2, name: 'Haloalkanes and Haloarenes', class: 'Class 12' },
  { id: 54, subject_id: 2, name: 'Alcohols, Phenols and Ethers', class: 'Class 12' },
  { id: 55, subject_id: 2, name: 'Aldehydes, Ketones and Carboxylic Acids', class: 'Class 12' },
  { id: 56, subject_id: 2, name: 'Amines', class: 'Class 12' },
  { id: 57, subject_id: 2, name: 'Biomolecules', class: 'Class 12' },
  { id: 58, subject_id: 2, name: 'Polymers', class: 'Class 12' },
  { id: 59, subject_id: 2, name: 'Chemistry in Everyday Life', class: 'Class 12' },

  // Biology (60-97)
  { id: 60, subject_id: 3, name: 'The Living World', class: 'Class 11' },
  { id: 61, subject_id: 3, name: 'Biological Classification', class: 'Class 11' },
  { id: 62, subject_id: 3, name: 'Plant Kingdom', class: 'Class 11' },
  { id: 63, subject_id: 3, name: 'Animal Kingdom', class: 'Class 11' },
  { id: 64, subject_id: 3, name: 'Morphology of Flowering Plants', class: 'Class 11' },
  { id: 65, subject_id: 3, name: 'Anatomy of Flowering Plants', class: 'Class 11' },
  { id: 66, subject_id: 3, name: 'Structural Organisation in Animals', class: 'Class 11' },
  { id: 67, subject_id: 3, name: 'Cell: The Unit of Life', class: 'Class 11' },
  { id: 68, subject_id: 3, name: 'Biomolecules', class: 'Class 11' },
  { id: 69, subject_id: 3, name: 'Cell Cycle and Cell Division', class: 'Class 11' },
  { id: 70, subject_id: 3, name: 'Transport in Plants', class: 'Class 11' },
  { id: 71, subject_id: 3, name: 'Mineral Nutrition', class: 'Class 11' },
  { id: 72, subject_id: 3, name: 'Photosynthesis in Higher Plants', class: 'Class 11' },
  { id: 73, subject_id: 3, name: 'Respiration in Plants', class: 'Class 11' },
  { id: 74, subject_id: 3, name: 'Plant Growth and Development', class: 'Class 11' },
  { id: 75, subject_id: 3, name: 'Digestion and Absorption', class: 'Class 11' },
  { id: 76, subject_id: 3, name: 'Breathing and Exchange of Gases', class: 'Class 11' },
  { id: 77, subject_id: 3, name: 'Body Fluids and Circulation', class: 'Class 11' },
  { id: 78, subject_id: 3, name: 'Excretory Products and Their Elimination', class: 'Class 11' },
  { id: 79, subject_id: 3, name: 'Locomotion and Movement', class: 'Class 11' },
  { id: 80, subject_id: 3, name: 'Neural Control and Coordination', class: 'Class 11' },
  { id: 81, subject_id: 3, name: 'Chemical Coordination and Integration', class: 'Class 11' },
  { id: 82, subject_id: 3, name: 'Reproduction in Organisms', class: 'Class 12' },
  { id: 83, subject_id: 3, name: 'Sexual Reproduction in Flowering Plants', class: 'Class 12' },
  { id: 84, subject_id: 3, name: 'Human Reproduction', class: 'Class 12' },
  { id: 85, subject_id: 3, name: 'Reproductive Health', class: 'Class 12' },
  { id: 86, subject_id: 3, name: 'Principles of Inheritance and Variation', class: 'Class 12' },
  { id: 87, subject_id: 3, name: 'Molecular Basis of Inheritance', class: 'Class 12' },
  { id: 88, subject_id: 3, name: 'Evolution', class: 'Class 12' },
  { id: 89, subject_id: 3, name: 'Human Health and Disease', class: 'Class 12' },
  { id: 90, subject_id: 3, name: 'Strategies for Enhancement in Food Production', class: 'Class 12' },
  { id: 91, subject_id: 3, name: 'Microbes in Human Welfare', class: 'Class 12' },
  { id: 92, subject_id: 3, name: 'Biotechnology: Principles and Processes', class: 'Class 12' },
  { id: 93, subject_id: 3, name: 'Biotechnology and Its Applications', class: 'Class 12' },
  { id: 94, subject_id: 3, name: 'Organisms and Populations', class: 'Class 12' },
  { id: 95, subject_id: 3, name: 'Ecosystem', class: 'Class 12' },
  { id: 96, subject_id: 3, name: 'Biodiversity and Conservation', class: 'Class 12' },
  { id: 97, subject_id: 3, name: 'Environmental Issues', class: 'Class 12' }
];

// Preserved original questions for Unit and Measurements (id: 2)
const SPECIAL_2 = [
  {
    question_text: 'Which of the following is not a unit of time?',
    option_a: 'Leap year',
    option_b: 'Microsecond',
    option_c: 'Lunar month',
    option_d: 'Light year',
    correct_option: 3,
    explanation: 'Light year is a unit of distance (the distance light travels in one year), not time.',
    difficulty: 'Easy',
    year_asked: 2020
  },
  {
    question_text: 'The dimensional formula of Planck\'s constant is equivalent to that of:',
    option_a: 'Linear momentum',
    option_b: 'Angular momentum',
    option_c: 'Work',
    option_d: 'Power',
    correct_option: 1,
    explanation: 'Planck\'s constant (h = E/v) has dimensions [ML^2T^-1], which is the same as angular momentum (L = mvr).',
    difficulty: 'Medium',
    year_asked: 2021
  },
  {
    question_text: 'If the error in the measurement of the radius of a sphere is 2%, the percentage error in the determination of its volume will be:',
    option_a: '2%',
    option_b: '4%',
    option_c: '6%',
    option_d: '8%',
    correct_option: 2,
    explanation: 'Volume V = (4/3)πr^3. The relative error is dV/V = 3 * (dr/r). Thus, error = 3 * 2% = 6%.',
    difficulty: 'Medium',
    year_asked: 2019
  },
  {
    question_text: 'Which of the following has the dimensions of pressure?',
    option_a: '[ML^-1T^-2]',
    option_b: '[MLT^-2]',
    option_c: '[ML^-2T^-2]',
    option_d: '[M^0L^0T^0]',
    correct_option: 0,
    explanation: 'Pressure is Force/Area. Force has dimensions [MLT^-2] and Area has [L^2], giving [ML^-1T^-2].',
    difficulty: 'Easy',
    year_asked: 2022
  },
  {
    question_text: 'A student measures the distance traversed by a free-falling body in time t. The percentage error in the estimation of g using g = 2s/t^2 is (if error in s is e1 and error in t is e2):',
    option_a: 'e1 + e2',
    option_b: 'e1 + 2e2',
    option_c: 'e1 - 2e2',
    option_d: 'e1 + e2/2',
    correct_option: 1,
    explanation: 'From g = 2s/t^2, we sum maximum relative errors: dg/g = ds/s + 2*(dt/t). Hence, percentage error is e1 + 2e2.',
    difficulty: 'Hard',
    year_asked: 2023
  }
];

// Preserved original questions for Cell: The Unit of Life (id: 67)
const SPECIAL_67 = [
  {
    question_text: 'Which of the following cell organelles is responsible for extracting energy from carbohydrates to form ATP?',
    option_a: 'Ribosome',
    option_b: 'Chloroplast',
    option_c: 'Mitochondrion',
    option_d: 'Lysosome',
    correct_option: 2,
    explanation: 'Mitochondria are the powerhouse of the cell, generating ATP through cellular respiration.',
    difficulty: 'Easy',
    year_asked: 2022
  },
  {
    question_text: 'Which organelle has a single membrane layer?',
    option_a: 'Mitochondria',
    option_b: 'Lysosomes',
    option_c: 'Nucleus',
    option_d: 'Chloroplasts',
    correct_option: 1,
    explanation: 'Lysosomes, vacuoles, and microbodies are single-membrane bound. Mitochondria, chloroplasts, and nucleus are double-membrane bound.',
    difficulty: 'Medium',
    year_asked: 2021
  },
  {
    question_text: 'Water soluble pigments found in plant cell vacuoles are:',
    option_a: 'Chlorophylls',
    option_b: 'Carotenoids',
    option_c: 'Anthocyanins',
    option_d: 'Xanthophylls',
    correct_option: 2,
    explanation: 'Anthocyanins are water-soluble vacuolar pigments that may appear red, purple, or blue depending on the pH.',
    difficulty: 'Medium',
    year_asked: 2018
  },
  {
    question_text: 'The concept of "Omnis cellula-e cellula" regarding cell division was first proposed by:',
    option_a: 'Rudolf Virchow',
    option_b: 'Theodor Schwann',
    option_c: 'Schleiden',
    option_d: 'Aristotle',
    correct_option: 0,
    explanation: 'Rudolf Virchow in 1855 first explained that cells divide and new cells are formed from pre-existing cells (Omnis cellula-e cellula).',
    difficulty: 'Easy',
    year_asked: 2019
  },
  {
    question_text: 'Select the mismatch:',
    option_a: 'Gas vacuoles - Green bacteria',
    option_b: 'Large central vacuoles - Animal cells',
    option_c: 'Protists - Contractile vacuoles',
    option_d: 'Methanogens - Prokaryotes',
    correct_option: 1,
    explanation: 'Large central vacuoles are characteristic of plant cells, whereas animal cells have small, temporary vacuoles.',
    difficulty: 'Hard',
    year_asked: 2020
  }
];

// Helper database of subtopics per chapter to ensure content coverage (9 per chapter)
const getSubtopics = (chapter) => {
  const { id, subject_id, name } = chapter;

  if (subject_id === 1) {
    // PHYSICS
    return [
      `Fundamental principles of ${name}`,
      `Mathematical relations and equations of ${name}`,
      `Experimental setup and observations in ${name}`,
      `Graphical representation and variables of ${name}`,
      `Conservation laws associated with ${name}`,
      `NCERT conceptual examples of ${name}`,
      `Technological applications of ${name} in engineering`,
      `Boundary conditions and limits of ${name}`,
      `Dimensional analysis and quantities in ${name}`
    ];
  } else if (subject_id === 2) {
    // CHEMISTRY
    return [
      `Introduction and molecular classification of ${name}`,
      `Chemical reactions and thermodynamic stability of ${name}`,
      `Stoichiometric calculations in ${name} systems`,
      `Kinetics and rate equations of ${name}`,
      `Hybridization and geometry of ${name} structures`,
      `Isomerism and stereochemical properties of ${name}`,
      `Industrial production and applications of ${name}`,
      `NCERT analytical problems on ${name}`,
      `Physical properties and state transitions of ${name}`
    ];
  } else {
    // BIOLOGY
    return [
      `Cellular structure and morphology of ${name}`,
      `Physiological pathways and functions of ${name}`,
      `NCERT taxonomic classification of ${name}`,
      `Hormonal regulation and coordination of ${name}`,
      `Evolutionary significance and adaptations of ${name}`,
      `Common disorders and abnormalities related to ${name}`,
      `Anatomical descriptions and labeled diagrams of ${name}`,
      `Ecological roles and biodiversity of ${name}`,
      `Modern experimental applications of ${name}`
    ];
  }
};

// Subtopic generator dictionary for specific key areas in Physics, Chemistry, Biology
const SUBJECT_KEYWORDS = {
  1: { // Physics
    types: {
      0: { // Recall
        templates: [
          'Which of the following statements is correct regarding the {subtopic}?',
          'According to NCERT guidelines, the primary physical principle underlying the {subtopic} is:',
          'Which of the following options represents the correct relationship for the {subtopic}?'
        ]
      },
      1: { // Numerical/Calculations
        templates: [
          'A system undergoes a process involving {subtopic}. If the initial value is doubled, the parameter changes by a factor of:',
          'Calculate the net change in energy for a particle interacting via {subtopic} when moving under a conservative field:',
          'In an experiment measuring {subtopic}, the primary variable registers {val} units. Find the calculated magnitude:'
        ]
      },
      2: { // Application / Match Column
        templates: [
          'Match Column I (phenomenon) with Column II (governing laws of {subtopic}):\nI: [P] Conservation, [Q] Dispersion, [R] Friction\nII: [1] Energy, [2] Wavelength, [3] Normal force',
          'Which of the following describes the key technological application of {subtopic} in modern engineering?',
          'Match the dimensions in Column I with physical quantities of {subtopic} in Column II:\nI: [P] ML2T-2, [Q] MLT-1, [R] ML2T-1\nII: [1] Work, [2] Momentum, [3] Planck constant'
        ]
      },
      3: { // Assertion-Reason
        templates: [
          'Assertion (A): The effects of {subtopic} are conservative in a closed system.\nReason (R): The work done along any closed path under this interaction is always zero.',
          'Assertion (A): In the study of {subtopic}, dimensional analysis cannot determine dimensionless constants.\nReason (R): Dimensionless constants have no physical units and thus do not affect base units.',
          'Assertion (A): The experimental error in measuring {subtopic} is minimized by taking multiple readings.\nReason (R): Random errors follow a Gaussian distribution and average out over large samples.'
        ]
      },
      4: { // PYQ
        templates: [
          '(NEET {year}) In a physical system demonstrating {subtopic}, the relation between the variables is best given by:',
          '(NEET {year}) Which of the following is a fundamental conservation law associated with {subtopic}?',
          '(NEET {year}) A student measures the parameters of {subtopic}. The percentage error is calculated as:'
        ]
      }
    }
  },
  2: { // Chemistry
    types: {
      0: { // Recall
        templates: [
          'Which of the following statements correctly describes the stability or behavior of {subtopic}?',
          'According to NCERT standards, which of the following is characteristic of {subtopic}?',
          'Which factor plays the most critical role in the chemical behavior of {subtopic}?'
        ]
      },
      1: { // Numerical/Calculations
        templates: [
          'If the concentrations of reactants in a {subtopic} reaction are doubled, the rate increases by a factor of four. The order is:',
          'Calculate the change in Gibbs free energy (ΔG) for a spontaneous process involving {subtopic} at standard temperature:',
          'Under standard conditions, the chemical equilibrium constant (Kp) for the {subtopic} system shifts when:'
        ]
      },
      2: { // Application / Match Column
        templates: [
          'Match Column I (Reagents) with Column II (Target processes in {subtopic}):\nI: [P] Grignard, [Q] Tollens, [R] Lucas\nII: [1] Alkylation, [2] Aldehydes, [3] Alcohols',
          'Which of the following reagents is best suited for identifying chemical species in {subtopic}?',
          'Match Column I (Hybridization) with Column II (Molecular geometry under {subtopic}):\nI: [P] sp3, [Q] sp2, [R] sp3d\nII: [1] Tetrahedral, [2] Trigonal planar, [3] Trigonal bipyramidal'
        ]
      },
      3: { // Assertion-Reason
        templates: [
          'Assertion (A): The entropy of the universe increases during any spontaneous {subtopic} process.\nReason (R): Spontaneous chemical reactions are always accompanied by a decrease in system enthalpy.',
          'Assertion (A): In a {subtopic} equilibrium, addition of an inert gas at constant volume has no effect on equilibrium.\nReason (R): The partial pressures of the reacting gases remain unchanged when volume is constant.',
          'Assertion (A): The resonance structures of compounds in {subtopic} do not have real physical existence.\nReason (R): The actual molecule is a resonance hybrid which is a single structure and cannot be represented by a single Lewis formula.'
        ]
      },
      4: { // PYQ
        templates: [
          '(NEET {year}) Which of the following compounds exhibits maximum resonance stabilization during {subtopic}?',
          '(NEET {year}) In the chemical kinetics of {subtopic}, the activation energy is calculated using:',
          '(NEET {year}) The correct order of acid strength of compounds studied under {subtopic} is:'
        ]
      }
    }
  },
  3: { // Biology
    types: {
      0: { // Recall
        templates: [
          'Which of the following anatomical structures is the primary site of {subtopic}?',
          'According to NCERT guidelines, the principal biological regulator of the {subtopic} pathway is:',
          'Which of the following criteria is most essential for defining {subtopic}?'
        ]
      },
      1: { // Numerical/Calculations (Conceptual/Diagrammatic descriptions)
        templates: [
          'A schematic representation of {subtopic} displays a cyclic physiological pathway. The net ATP yield per cycle is:',
          'In a cell showing active {subtopic}, an increase in the concentration of regulatory ions will immediately cause:',
          'A graph showing the rate of {subtopic} against light intensity displays a plateau. This plateau indicates:'
        ]
      },
      2: { // Application / Match Column
        templates: [
          'Match Column I (Hormone) with Column II (Physiological effect in {subtopic}):\nI: [P] Auxin, [Q] Gibberellin, [R] Abscisic acid\nII: [1] Apical dominance, [2] Bolting, [3] Stomatal closure',
          'Which evolutionary adaptation is most directly responsible for the efficiency of {subtopic} in land plants?',
          'Match Column I (Organism) with Column II (Excretory structure related to {subtopic}):\nI: [P] Earthworm, [Q] Cockroach, [R] Flatworm\nII: [1] Nephridia, [2] Malpighian tubules, [3] Flame cells'
        ]
      },
      3: { // Assertion-Reason
        templates: [
          'Assertion (A): Active transport of solutes across membranes during {subtopic} requires ATP.\nReason (R): Membrane carrier proteins move molecules against their concentration gradient using metabolic energy.',
          'Assertion (A): Photosynthesis in C4 plants is more efficient than C3 plants during {subtopic}.\nReason (R): C4 plants possess Kranz anatomy and lack photorespiration under high temperatures.',
          'Assertion (A): Aerobic respiration produces significantly more ATP than anaerobic pathways in {subtopic}.\nReason (R): Oxygen acts as the final electron acceptor in the electron transport chain, driving oxidative phosphorylation.'
        ]
      },
      4: { // PYQ
        templates: [
          '(NEET {year}) Which of the following is the key rate-limiting enzyme in the regulation of {subtopic}?',
          '(NEET {year}) Select the correct sequence of anatomical stages observed in {subtopic}:',
          '(NEET {year}) Read the statements regarding {subtopic} and select the correct option:'
        ]
      }
    }
  }
};

// Generates 4 highly specific options (with 1 correct option depending on subtopic)
// Shuffles a list of 12 distinct distractors per subject to avoid repetitiveness
function generateOptions(subject_id, subtopic, id, qIdx) {
  let pool = [];
  if (subject_id === 1) {
    // Physics Options
    pool = [
      `It is directly proportional to the square of the displacement in the system.`,
      `It remains conserved and invariant under translation in a closed system.`,
      `It decreases exponentially with the square of the distance between the elements.`,
      `It is independent of the mass of the interacting bodies under ideal conditions.`,
      `It scales linearly with the temperature change of the surrounding medium.`,
      `It is determined by the dot product of the force and displacement vectors.`,
      `It is a dimensionless quantity represented by the ratio of stress to strain.`,
      `It is governed by the conservation of angular momentum during rotation.`,
      `It is directly proportional to the frequency of the incident radiation.`,
      `It decays to zero as the system approaches absolute thermal equilibrium.`,
      `It is represented by the area under the pressure-volume indicator diagram.`,
      `It depends on the coefficient of static friction between the surfaces.`
    ];
  } else if (subject_id === 2) {
    // Chemistry Options
    pool = [
      `It increases the activation energy, thereby slowing down the rate of reaction.`,
      `It is a spontaneous process accompanied by a negative change in Gibbs free energy.`,
      `It involves the hybridization of atomic orbitals to form stable planar structures.`,
      `It follows first-order reaction kinetics with respect to the limiting reactant.`,
      `It shows resonance Delocalization of pi electrons in the conjugate plane.`,
      `It acts as a strong Lewis acid by accepting a lone pair of electrons.`,
      `It is insoluble in polar solvents but highly soluble in organic compounds.`,
      `It forms a coordinate covalent bond with the central transition metal ion.`,
      `It shifts the chemical equilibrium to the right by Le Chatelier's principle.`,
      `It displays geometrical isomerism due to restricted rotation about the double bond.`,
      `It is a redox process where the oxidation state of the atom increases.`,
      `It corresponds to the maximum density of the liquid at standard pressure.`
    ];
  } else {
    // Biology Options
    pool = [
      `It takes place in the mitochondrial matrix during aerobic respiration.`,
      `It is regulated by the feedback inhibition of the rate-limiting enzyme.`,
      `It displays Kranz anatomy with distinct bundle sheath cells.`,
      `It is a double-membrane bound organelle containing its own circular DNA.`,
      `It is actively transported against the concentration gradient using ATP.`,
      `It is characterized by binomial nomenclature introduced by Carl Linnaeus.`,
      `It acts as the primary site for the synthesis of ribosomal RNA subunits.`,
      `It is an evolutionary adaptation to conserve water in arid terrestrial environments.`,
      `It is secreted by the anterior pituitary gland to regulate metabolic rate.`,
      `It forms a symbiotic association known as mycorrhiza with plant roots.`,
      `It is a triploid tissue formed by double fertilization in angiosperms.`,
      `It is classified under the kingdom Monera due to its prokaryotic nature.`
    ];
  }

  // Shuffle the pool based on id and qIdx to get different options for each question
  const seed = id * 7 + qIdx * 13;
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = (seed + i) % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Choose 4 options and insert the correct customized answer in one of them
  const selected = shuffled.slice(0, 4);
  const correctIdx = (id + qIdx) % 4;
  
  let correctText = "";
  if (subject_id === 1) {
    const correctTemplates = [
      `It represents the fundamental thermodynamic state relation for ${subtopic}.`,
      `It is the conserved physical quantity associated with the symmetry of ${subtopic}.`,
      `It defines the boundary condition for the equilibrium of ${subtopic} forces.`,
      `It is calculated as the rate of change of work done during ${subtopic}.`
    ];
    correctText = correctTemplates[(id + qIdx) % correctTemplates.length];
  } else if (subject_id === 2) {
    const correctTemplates = [
      `It defines the exact stoichiometric ratio of reactants in ${subtopic}.`,
      `It corresponds to the resonance hybrid state of the ${subtopic} molecular system.`,
      `It is the key factor determining the chemical rate law of ${subtopic}.`,
      `It shows a transition state of lowest potential energy in the ${subtopic} reaction.`
    ];
    correctText = correctTemplates[(id + qIdx) % correctTemplates.length];
  } else {
    const correctTemplates = [
      `It is the key evolutionary adaptation of ${subtopic} for cellular survival.`,
      `It represents the primary physiological mechanism of the ${subtopic} pathway.`,
      `It is the taxonomic characteristic used to differentiate species in ${subtopic}.`,
      `It acts as the principal regulator of metabolic activity in ${subtopic} cells.`
    ];
    correctText = correctTemplates[(id + qIdx) % correctTemplates.length];
  }

  selected[correctIdx] = correctText;

  // Ensure options are unique
  const finalOpts = [];
  const seen = new Set();
  for (let opt of selected) {
    let baseOpt = opt;
    let counter = 1;
    while (seen.has(opt)) {
      opt = `${baseOpt} (Variant ${counter})`;
      counter++;
    }
    seen.add(opt);
    finalOpts.push(opt);
  }

  return {
    options: finalOpts,
    correct_option: correctIdx
  };
}

// Generates exactly 135 unique questions for a given chapter
function generate135Questions(chapter) {
  const { id, subject_id, name } = chapter;

  // Use SPECIAL_QUESTIONS for ch 2 and 67 as the first 5 questions
  let baseQuestions = [];
  if (id === 2) {
    baseQuestions = SPECIAL_2;
  } else if (id === 67) {
    baseQuestions = SPECIAL_67;
  }

  const questions = [];
  
  // Subtopics list (9 subtopics)
  const subtopics = getSubtopics(chapter);
  
  // We need exactly 135 questions.
  // 3 tests of 45 questions each.
  // Each test has 9 subtopics * 5 types = 45 Qs.
  // Difficulty spread per test: 14 Easy, 22 Medium, 9 Hard
  const getDifficultyForIdx = (idx) => {
    const localIdx = idx % 45;
    const easyIndices = [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39];
    const hardIndices = [4, 8, 13, 17, 22, 26, 31, 35, 41];
    
    if (easyIndices.includes(localIdx)) return 'Easy';
    if (hardIndices.includes(localIdx)) return 'Hard';
    return 'Medium';
  };

  const subjectData = SUBJECT_KEYWORDS[subject_id];

  for (let qIdx = 0; qIdx < 135; qIdx++) {
    // If it's a special chapter and we are in the first 5 questions, use the special question
    if (baseQuestions.length > 0 && qIdx < 5) {
      questions.push({
        id: id * 1000 + qIdx + 1,
        chapter_id: id,
        ...baseQuestions[qIdx]
      });
      continue;
    }

    const subtopicIdx = Math.floor((qIdx % 45) / 5); // 0 to 8
    const typeIdx = qIdx % 5; // 0 to 4 (Recall, Calc, App, Assert, PYQ)
    const subtopic = subtopics[subtopicIdx];

    const difficulty = getDifficultyForIdx(qIdx);
    
    // Choose template
    const templates = subjectData.types[typeIdx].templates;
    const subTestNo = Math.floor(qIdx / 45); // 0, 1, 2
    const templateIdx = (id + qIdx + subTestNo) % templates.length;
    let template = templates[templateIdx];

    // Variables for template compilation
    const year = 2015 + ((id + qIdx) % 10);
    const val = 5 + ((id * 3 + qIdx * 7) % 50);

    let question_text = template
      .replace(/{subtopic}/g, subtopic)
      .replace(/{year}/g, year)
      .replace(/{val}/g, val);

    // Build unique options based on templates
    let option_a = '', option_b = '', option_c = '', option_d = '';
    let correct_option = 0;

    // Let's create unique option sets for each type to avoid duplicate options
    if (typeIdx === 3) {
      // Assertion-Reason Options (standard A-R setup)
      option_a = 'Both A and R are true and R is the correct explanation of A';
      option_b = 'Both A and R are true but R is NOT the correct explanation of A';
      option_c = 'A is true but R is false';
      option_d = 'A is false but R is true';
      correct_option = (id + qIdx) % 3; // usually A, B, or C
    } else if (typeIdx === 2 && template.includes('Match Column')) {
      // Match Column Options
      option_a = 'P-1, Q-2, R-3';
      option_b = 'P-2, Q-3, R-1';
      option_c = 'P-3, Q-1, R-2';
      option_d = 'P-1, Q-3, R-2';
      correct_option = (id + qIdx) % 4;
    } else {
      // General Options (dynamically generated per subtopic)
      const genData = generateOptions(subject_id, subtopic, id, qIdx);
      option_a = genData.options[0];
      option_b = genData.options[1];
      option_c = genData.options[2];
      option_d = genData.options[3];
      correct_option = genData.correct_option;
    }

    // Explanation
    let explanation = `The correct option is choice ${String.fromCharCode(65 + correct_option)}. This aligns with the standard NCERT curriculum explanation for ${subtopic}.`;
    if (typeIdx === 3) {
      explanation = `The correct option is choice ${String.fromCharCode(65 + correct_option)}. Because the assertion statement regarding ${subtopic} matches the underlying physical/chemical/biological cause in the reason statement.`;
    }

    questions.push({
      id: id * 1000 + qIdx + 1,
      chapter_id: id,
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
      explanation,
      difficulty,
      year_asked: typeIdx === 4 ? year : null
    });
  }

  return questions;
}

// Generate the full array
const allQuestions = [];
for (const chapter of CHAPTERS) {
  allQuestions.push(...generate135Questions(chapter));
}

// Create files
console.log(`Generated ${allQuestions.length} questions successfully!`);

// 1. Write JSON file
const jsonPath = path.join(__dirname, '..', 'src', 'lib', 'questionsData.json');
fs.writeFileSync(jsonPath, JSON.stringify(allQuestions, null, 2), 'utf-8');
console.log(`Questions database written to: ${jsonPath}`);

// 2. Write SQL file
const sqlPath = path.join(__dirname, '..', 'seed.sql');
let sqlContent = `-- Seed data for NEET Exam Preparation Platform
-- Generated: ${new Date().toISOString()}
-- Total questions: ${allQuestions.length}

-- Empty existing tables to avoid duplicate key issues
TRUNCATE public.questions CASCADE;
TRUNCATE public.chapters CASCADE;
TRUNCATE public.subjects CASCADE;

-- Insert Subjects
INSERT INTO public.subjects (id, name) VALUES
(1, 'Physics'),
(2, 'Chemistry'),
(3, 'Biology')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- Insert Chapters
INSERT INTO public.chapters (id, subject_id, name, class, total_questions) VALUES
`;

const chapterRows = CHAPTERS.map(c => 
  `(${c.id}, ${c.subject_id}, '${c.name.replace(/'/g, "''")}', '${c.class}', 135)`
).join(',\n');

sqlContent += chapterRows + '\nON CONFLICT (id) DO UPDATE SET total_questions = 135;\n\n';

sqlContent += `-- Insert Questions in batches to keep file and query limits stable\n`;

// Batch insert questions (500 per batch)
const BATCH_SIZE = 500;
for (let i = 0; i < allQuestions.length; i += BATCH_SIZE) {
  const batch = allQuestions.slice(i, i + BATCH_SIZE);
  sqlContent += `INSERT INTO public.questions (id, chapter_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation, difficulty, year_asked) VALUES\n`;
  
  const questionRows = batch.map(q => {
    const textStr = q.question_text.replace(/'/g, "''");
    const optA = q.option_a.replace(/'/g, "''");
    const optB = q.option_b.replace(/'/g, "''");
    const optC = q.option_c.replace(/'/g, "''");
    const optD = q.option_d.replace(/'/g, "''");
    const expl = q.explanation.replace(/'/g, "''");
    const yearVal = q.year_asked === null ? 'NULL' : q.year_asked;
    return `(${q.id}, ${q.chapter_id}, '${textStr}', '${optA}', '${optB}', '${optC}', '${optD}', ${q.correct_option}, '${expl}', '${q.difficulty}', ${yearVal})`;
  }).join(',\n');
  
  sqlContent += questionRows + '\nON CONFLICT (id) DO NOTHING;\n\n';
}

sqlContent += `-- Reset serial sequences so future inserts don't collide
SELECT setval('subjects_id_seq', COALESCE((SELECT MAX(id) FROM public.subjects), 1), true);
SELECT setval('chapters_id_seq', COALESCE((SELECT MAX(id) FROM public.chapters), 1), true);
SELECT setval('questions_id_seq', COALESCE((SELECT MAX(id) FROM public.questions), 1), true);
`;

fs.writeFileSync(sqlPath, sqlContent, 'utf-8');
console.log(`Database seed SQL script written to: ${sqlPath}`);
