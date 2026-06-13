export interface Chapter {
  index: number;
  title: string;
  shortTitle: string;
  description: string;
  fileName: string;
  icon: string;
  knowledgePoints: string[];
}

export interface KnowledgePoint {
  name: string;
  chapter: number;
  definition?: string;
  relatedPoints: string[];
  importance: 'high' | 'medium' | 'low';
}
