// EXPORTS: ICoverType, MOCK_COVER_TYPES
export interface ICoverType {
  id: string
  name: string
  ratio: string
  width: number
  height: number
}

export const MOCK_COVER_TYPES: ICoverType[] = [
  {
    id: '1',
    name: '竖版 3:4',
    ratio: '3:4',
    width: 1080,
    height: 1440,
  },
  {
    id: '2',
    name: '横版 4:3',
    ratio: '4:3',
    width: 1440,
    height: 1080,
  },
  {
    id: '3',
    name: '横版 2.35:1',
    ratio: '2.35:1',
    width: 1080,
    height: 460,
  },
]
