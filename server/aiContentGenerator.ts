import OpenAI from 'openai';
import { Activity, InsertActivity, Milestone, InsertMilestone, User } from '@shared/schema';

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export interface GeneratedActivity {
  title: string;
  description: string;
  focusArea: string;
  totalMilestones: number;
  estimatedDuration: number;
  milestones: GeneratedMilestone[];
}

export interface GeneratedMilestone {
  title: string;
  description: string;
  orderIndex: number;
  xpReward: number;
}

export class AIContentGenerator {
  
  async generatePersonalizedActivities(user: User, count: number = 5): Promise<GeneratedActivity[]> {
    try {
      // Check if OpenAI API key is available
      if (!process.env.OPENAI_API_KEY) {
        console.log('No OpenAI API key found, using robust fallback content generation');
        return this.getFallbackActivities(user);
      }

      const prompt = this.createActivityGenerationPrompt(user, count);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert personal development and learning coach who creates engaging, achievable challenges that help people grow. Create activities that are practical, measurable, and tailored to the user's specific situation."
          },
          {
            role: "user", 
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.8,
        max_tokens: 4000
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result.activities || this.getFallbackActivities(user);
      
    } catch (error) {
      console.error('Error generating personalized activities, using fallback:', error);
      return this.getFallbackActivities(user);
    }
  }

  async generateActivityMilestones(activity: Activity, user: User): Promise<GeneratedMilestone[]> {
    try {
      const prompt = this.createMilestoneGenerationPrompt(activity, user);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert at breaking down complex goals into achievable milestones. Create milestones that are specific, measurable, and progressively challenging."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 2000
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result.milestones || [];
      
    } catch (error) {
      console.error('Error generating milestones:', error);
      return this.getFallbackMilestones(activity);
    }
  }

  async generateChallengeVariations(baseActivity: Activity, count: number = 3): Promise<GeneratedActivity[]> {
    try {
      const prompt = `
Create ${count} variations of this challenge that maintain the same core focus but offer different approaches:

Base Challenge:
Title: ${baseActivity.title}
Description: ${baseActivity.description}
Focus Area: ${baseActivity.focusArea}
Duration: ${baseActivity.estimatedDuration} days

Create variations that:
- Target different skill levels (beginner, intermediate, advanced)
- Use different learning styles (visual, auditory, kinesthetic)
- Offer different time commitments
- Maintain the same focus area but with fresh approaches

Respond with JSON in this format:
{
  "activities": [
    {
      "title": "string",
      "description": "string", 
      "focusArea": "string",
      "totalMilestones": number,
      "estimatedDuration": number,
      "milestones": [
        {
          "title": "string",
          "description": "string", 
          "orderIndex": number,
          "xpReward": number
        }
      ]
    }
  ]
}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a creative learning designer who excels at creating diverse approaches to the same learning objective."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.9,
        max_tokens: 3000
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result.activities || [];
      
    } catch (error) {
      console.error('Error generating challenge variations:', error);
      return [];
    }
  }

  async generateDailyTasks(milestone: Milestone, user: User, dayNumber: number): Promise<string[]> {
    try {
      const prompt = `
Generate 3-5 specific, actionable daily tasks for day ${dayNumber} of this milestone:

Milestone: ${milestone.title}
Description: ${milestone.description}

User Context:
- Available time per day: ${user.availableTimePerDay || 30} minutes
- Motivation style: ${user.motivationStyle || 'self-driven'}
- Experience level: ${user.level || 1}

Create tasks that:
- Are achievable in the available time
- Build toward the milestone objective
- Match the user's motivation style
- Are specific and measurable

Respond with JSON in this format:
{
  "tasks": ["task 1", "task 2", "task 3"]
}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a productivity expert who creates specific, achievable daily actions that build toward larger goals."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 1000
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result.tasks || [];
      
    } catch (error) {
      console.error('Error generating daily tasks:', error);
      return this.getFallbackDailyTasks(milestone, dayNumber);
    }
  }

  private createActivityGenerationPrompt(user: User, count: number): string {
    return `
Generate ${count} personalized growth activities/challenges for this user:

User Profile:
- Focus Area: ${user.focusArea || 'personal development'}
- Interests: ${user.interests?.join(', ') || 'learning, growth'}
- Primary Goals: ${user.primaryGoals?.join(', ') || 'self-improvement'}
- Experience Level: ${user.level || 1}
- Available Time: ${user.availableTimePerDay || 30} minutes/day
- Motivation Style: ${user.motivationStyle || 'self-driven'}
- Challenge Level: ${user.challengeLevel || 'beginner'}
- Age Range: ${user.ageRange || '25-34'}

Create activities that:
- Match their focus area and interests
- Are appropriate for their experience level
- Fit within their available time
- Align with their motivation style
- Are engaging and practical
- Have clear, measurable outcomes
- Use SMART goals methodology (Specific, Measurable, Achievable, Relevant, Time-bound)

IMPORTANT XP CONSTRAINTS:
- Total activity XP must be between 50-1000 XP
- Individual milestone XP should be 10-200 XP based on complexity
- Beginner milestones: 10-50 XP each
- Intermediate milestones: 30-100 XP each  
- Advanced milestones: 50-200 XP each

Each activity should have 3-5 milestones that progressively build skills with realistic, achievable steps.

Respond with JSON in this exact format:
{
  "activities": [
    {
      "title": "string",
      "description": "string",
      "focusArea": "${user.focusArea || 'productivity'}",
      "totalMilestones": number,
      "estimatedDuration": number,
      "milestones": [
        {
          "title": "string (specific, actionable milestone)",
          "description": "string (detailed SMART goal description)",
          "orderIndex": number,
          "xpReward": number (10-200 based on complexity)
        }
      ]
    }
  ]
}
`;
  }

  private createMilestoneGenerationPrompt(activity: Activity, user: User): string {
    return `
Create ${activity.totalMilestones} progressive milestones for this activity:

Activity: ${activity.title}
Description: ${activity.description}
Focus Area: ${activity.focusArea}
Duration: ${activity.estimatedDuration} days

User Context:
- Experience Level: ${user.level || 1}
- Available Time: ${user.availableTimePerDay || 30} minutes/day
- Motivation Style: ${user.motivationStyle || 'self-driven'}

Create milestones that:
- Build progressively in difficulty
- Are achievable within the timeframe
- Match the user's experience level
- Have clear success criteria
- Offer appropriate XP rewards (50-200 points each)

Respond with JSON in this format:
{
  "milestones": [
    {
      "title": "string",
      "description": "string", 
      "orderIndex": number,
      "xpReward": number
    }
  ]
}
`;
  }

  private getFallbackActivities(user: User): GeneratedActivity[] {
    const focusArea = user.focusArea || 'productivity';
    
    return [
      {
        title: `${focusArea.charAt(0).toUpperCase() + focusArea.slice(1)} Fundamentals`,
        description: `Build strong foundations in ${focusArea} with practical daily exercises.`,
        focusArea,
        totalMilestones: 4,
        estimatedDuration: 14,
        milestones: [
          {
            title: "Foundation Setup",
            description: "Establish basic systems and identify 3 key improvement areas",
            orderIndex: 1,
            xpReward: 25
          },
          {
            title: "Skill Building",
            description: "Practice core techniques for 7 consecutive days",
            orderIndex: 2,
            xpReward: 40
          },
          {
            title: "Application Practice",
            description: "Apply skills in 3 real scenarios and document results",
            orderIndex: 3,
            xpReward: 35
          },
          {
            title: "Mastery Integration",
            description: "Maintain consistent practice for 14 days and teach concept to someone",
            orderIndex: 4,
            xpReward: 100
          }
        ]
      }
    ];
  }

  private getFallbackMilestones(activity: Activity): GeneratedMilestone[] {
    const milestoneCount = activity.totalMilestones;
    const milestones: GeneratedMilestone[] = [];
    
    // Calculate realistic XP distribution (total should be 50-1000)
    const totalXPBudget = Math.min(1000, Math.max(50, milestoneCount * 40));
    const baseXP = Math.floor(totalXPBudget / milestoneCount);
    
    for (let i = 1; i <= milestoneCount; i++) {
      // Progressive XP increase for later milestones
      const progressiveBonus = Math.floor((i - 1) * (baseXP * 0.3));
      const xpReward = Math.min(200, Math.max(10, baseXP + progressiveBonus));
      
      milestones.push({
        title: `${activity.title} - Phase ${i}`,
        description: `Complete phase ${i} objectives: establish progress tracking, practice core techniques, and document results`,
        orderIndex: i,
        xpReward
      });
    }
    
    return milestones;
  }

  private getFallbackDailyTasks(milestone: Milestone, dayNumber: number): string[] {
    return [
      `Review ${milestone.title} objectives for day ${dayNumber}`,
      `Complete core activity related to ${milestone.title}`,
      `Reflect on progress and note insights`,
      `Prepare for tomorrow's activities`
    ];
  }
}

export const aiContentGenerator = new AIContentGenerator();