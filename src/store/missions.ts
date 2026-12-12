import type { BuildingId } from '../types/hearth';

export const subjects = ['workshop', 'observatory', 'greenhouse', 'campfire'] as const;
export const week = [...subjects, 'journal'] as const;
export type Mission = typeof week[number];
export const days = ['Monday','Tuesday','Wednesday','Thursday','Friday'];
export const titles = {
  workshop: 'Power the moon base',
  observatory: 'Measure the Moon',
  greenhouse: 'Build a tiny ecosystem',
  campfire: 'Make a case for water',
  journal: 'My field journal',
};
export const topics = {
  workshop: 'Physics', observatory: 'Space math', greenhouse: 'Botany', campfire: 'Reading & debate', journal: 'Field study',
};
export const rooms = {
  workshop: 'Workshop', observatory: 'Observatory', greenhouse: 'Greenhouse', campfire: 'Campfire',
};
export const questions = {
  workshop: 'Can you light the habitat and rover at 100% without overloading the grid?',
  observatory: 'If Earth were a 2 cm marble, how far away would you put the Moon?',
  greenhouse: 'How can a fern stay hydrated inside a sealed jar?',
  campfire: 'Which detail best supports the crew’s plan to collect water?',
  journal: 'What did you notice outdoors? Capture one detail and one question.',
};
export const hints = {
  workshop: ['Trace each path. Where does the voltage split?', 'Try giving the two modules their own branches. What happens when you add a second power source?'],
  observatory: ['The distance is about 30 Earth diameters.', 'Each Earth diameter in our model measures 2 cm. What is 30 times that length?'],
  greenhouse: ['What happens when water vapor touches cooler glass?', 'Start with water leaving the soil. End with droplets falling back down.'],
  campfire: ['Look for a measurement related to water.', 'Which sentence tells you how much the crew could collect?'],
};
export const examples: Record<BuildingId,string> = {
  workshop: 'I tried parallel branches so each module gets its own path.',
  observatory: 'I used 30 Earth diameters to estimate the distance.',
  greenhouse: 'The water on the glass can fall back into the soil.',
  campfire: 'A measured amount is stronger evidence than a prediction.',
};
export const evidence = {
  workshop: 'Powered both modules at 100% with parallel branches.',
  observatory: 'Placed the Moon 60 cm away in a model with a 2 cm Earth.',
  greenhouse: 'Traced evaporation, condensation and rainfall in a sealed jar.',
  campfire: 'Identified a measured water yield as evidence for a claim.',
  journal: 'Saved an observation and a question from the field.',
};
export const members = {
  workshop: ['Leo','Zoe'], observatory: ['Sam','Zoe'], greenhouse: ['Zoe','Leo','Sam'], campfire: ['Zoe','Sam','Leo'],
};
