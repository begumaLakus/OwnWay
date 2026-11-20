import { processTestResults, saveCareerSuggestions } from "./test.service";

// Gövde doğrulaması route'taki JSON şemasıyla yapılır; hatalar global handler'a gider.
export const submitTestHandler = async (request: any, reply: any) => {
  const recommendations = await processTestResults(request.user.id, request.body);
  return reply.send({
    success: true,
    message: "Test başarıyla güncellendi! Yeni önerilerin hazır.",
    data: recommendations,
  });
};

export const submitCareerHandler = async (request: any, reply: any) => {
  const { occupations } = request.body as { occupations: string[] };
  await saveCareerSuggestions(request.user.id, occupations);
  return reply.send({ success: true, message: "Meslek önerilerin kaydedildi! 🎉", data: occupations });
};
