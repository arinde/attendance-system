import { useQuery } from '@tanstack/react-query';
import { getStudents } from '@/lib/api/users';

export const useStudents = () => {
  return useQuery({
    queryKey: ['students'],
    queryFn: getStudents,
  });
};
