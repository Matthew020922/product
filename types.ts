
export interface StoryboardFramePrompt {
  scene_number: number;
  prompt: string;
  description: string;
}

export interface StoryboardScript {
  title: string;
  script_summary: string;
  frames: StoryboardFramePrompt[];
}

export interface AdStyleSuggestion {
  style: string;
  keywords: string;
}
