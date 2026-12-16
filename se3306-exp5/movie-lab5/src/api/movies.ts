import type { Movie } from '../types'

export async function fetchMovies(): Promise<Movie[]> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 300)
  })

  return [
    { id: 1, title: '肖申克的救赎', year: 1994 },
    { id: 2, title: '霸王别姬', year: 1993 },
    { id: 3, title: '阿甘正传', year: 1994 },
    { id: 4, title: '泰坦尼克号', year: 1997 },
    { id: 5, title: '千与千寻', year: 2001 },
    { id: 6, title: '大话西游', year: 1995 },
    { id: 7, title: '活着', year: 1994 },
  ]
}