export interface IcebreakerPrompts {
  student: string[];
  professional: string[];
  general: string[];
}

export const icebreakers: IcebreakerPrompts = {
  student: [
    "What's your typical study schedule?",
    "Do you prefer studying at home or in libraries?",
    "What's your major and what year are you in?",
  ],
  professional: [
    "What's your typical work schedule?",
    "Do you work from home or commute to an office?",
    "What industry are you in?",
  ],
  general: [
    "What are your hobbies outside of work/school?",
    "How do you like to spend weekends?",
    "What's important to you in a living space?",
  ],
};

/**
 * Get icebreaker prompts based on user role
 */
export function getIcebreakers(role?: 'student' | 'professional'): string[] {
  const prompts: string[] = [...icebreakers.general];

  if (role === 'student') {
    prompts.push(...icebreakers.student);
  } else if (role === 'professional') {
    prompts.push(...icebreakers.professional);
  }

  return prompts;
}
