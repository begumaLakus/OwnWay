import { prisma } from "../../config/prisma";

export const findUserByEmail = async (email: string) => {
  return await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      password_hash: true,
      role: true,
      profile: {
        select: {
          first_name: true,
          last_name: true,
          current_location: true,
          high_school: true,
          dept_type: true,
          personality_type: true,
          financial_status: true,
        },
      },
    },
  });
};
