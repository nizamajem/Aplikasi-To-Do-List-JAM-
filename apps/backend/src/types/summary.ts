export interface CategorySummary {
  category: string;
  total: number;
  completed: number;
}

export interface Summary {
  total: number;
  completed: number;
  pending: number;
  completion_rate: number;
  categories: CategorySummary[];
}
