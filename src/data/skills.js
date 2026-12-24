// Skills, grouped. Each group is one card and one point cluster in the 3D skill space.
// `usedIn` names real projects, so every skill has proof next to it. `position` is the
// cluster centre inside the cube (each axis roughly -1 to 1).
export const skillGroups = [
  {
    id: 'languages',
    title: 'Languages',
    skills: ['Python', 'C', 'C++', 'JavaScript'],
    usedIn: ['every project'],
    position: [-0.9, -0.5, 0.35],
  },
  {
    id: 'ml',
    title: 'ML and data',
    skills: ['PyTorch', 'scikit-learn', 'NumPy', 'pandas'],
    usedIn: ['EEG decoding', 'Fashion-MNIST'],
    position: [-0.75, 0.6, -0.5],
  },
  {
    id: 'vision',
    title: 'Vision and signals',
    skills: ['YOLO', '[OpenCV]', '[MNE]', '[ROS 2]'],
    usedIn: ['EEG decoding', 'rescue drone', 'VISTA'],
    position: [0.75, 0.5, 0.5],
  },
  {
    id: 'web',
    title: 'Web and tools',
    skills: ['React', 'Node', 'Supabase', 'Git', 'Azure (AZ-900)'],
    usedIn: ['LEAD CTF platform', 'Spendly'],
    position: [1, -0.7, 0.15],
  },
];

/** Group locked when the section first shows. */
export const DEFAULT_SKILL_GROUP = 'vision';
