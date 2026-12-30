export interface SliderItem {
  id: number;
  title?: string;
  description?: string;
  buttonText?: string;
  buttonUrl?: string;
  image?: string;
  color?: string;
}

export interface Slider {
  id: number;
  client: string;
  page: SliderItem[];
  createdAt: Date;
  updatedAt: Date;
}
