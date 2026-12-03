export type AttireCategory = 'aodai' | 'dam_vay';

export interface AttirePhoto {
  id: string;
  productCode: string;
  title: string;
  category: AttireCategory;
  categoryName: string;
  imageUrl: string;
  source: 'github' | 'sample';
  fileName?: string;
}
