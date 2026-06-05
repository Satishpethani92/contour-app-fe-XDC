export type Template<T> = {
  createdAt: string;
  createdBy: string;
  id: string;
  starred: boolean;
  templateType: string; // Enum 'DC'
  title: string;
  updatedAt: string;
  updatedBy: string;
  data: T;
};

export type TemplatePost<T> = {
  title: string;
  starred: boolean;
  payload: T;
};
