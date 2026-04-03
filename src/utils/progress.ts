import { Project, Skill, Certificate, ProgressStats } from '../types';

export const calculateProgress = (
  projects: Project[],
  skills: Skill[],
  certificates: Certificate[]
): ProgressStats => {
  // Base points for projects (quality over quantity)
  const projectPoints = projects.length * 5;
  
  // Base points for certificates
  const certificatePoints = certificates.length * 5;

  // Skill points only awarded if the skill is used in at least one project
  let skillPoints = 0;
  skills.forEach(skill => {
    const isUsedInProject = projects.some(project => 
      project.tech_stack?.toLowerCase().includes(skill.skill_name.toLowerCase())
    );
    
    if (isUsedInProject) {
      skillPoints += 10; // High reward for applied skills
    } else {
      skillPoints += 1; // Minimal reward for just listing a skill
    }
  });

  const totalPoints = projectPoints + skillPoints + certificatePoints;
  
  // Harder capping and stages
  const maxPoints = 200; // Increased max points to make percentage growth slower
  const percentage = Math.min(Math.round((totalPoints / maxPoints) * 100), 100);

  let stage: ProgressStats['stage'] = 'Beginner';
  if (percentage >= 90) stage = 'Industry Ready';
  else if (percentage >= 60) stage = 'Builder';
  else if (percentage >= 30) stage = 'Learner';

  return {
    points: totalPoints,
    percentage,
    stage,
  };
};
