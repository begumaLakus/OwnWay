import { prisma } from "../../config/prisma";
import { UNIVERSITY_DEPARTMENTS_LIMIT } from "../../config/constants";

export const getCityDiscoveryData = async (cityName: string) => {
  return prisma.city.findFirst({
    where: {
      city_name: {
        equals: cityName,
        mode: 'insensitive' // "istanbul" yazınca da "İstanbul"u bulur
      }
    },
    include: {
      universities: {
        include: {
          departments: {
            orderBy: { base_score: "desc" },
            take: UNIVERSITY_DEPARTMENTS_LIMIT, // Üniversite başına en fazla 20 bölüm (taban puana göre sıralı)
          }
        }
      }
    }
  });
};