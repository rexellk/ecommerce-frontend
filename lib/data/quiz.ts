import { sdk } from "@/services/sdk-client";
import { StyleQuizQuestion } from "@/types/quiz";
import {
  CreateUserStyleQuizBody,
  FetchStyleQuizQuestionsResponse,
  SubmitStyleQuizAnswersResponse,
} from "@/types/quiz";

export const fetchStyleQuizQuestions =
  async (): Promise<FetchStyleQuizQuestionsResponse> => {
    try {
      const data = await sdk.client.fetch<FetchStyleQuizQuestionsResponse>(
        "/store/style-quiz",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return data;
    } catch (error) {
      console.error("Failed to fetch style quiz questions:", error);
      return {
        questions: [],
        count: 0,
        limit: 0,
        offset: 0,
      };
    }
  };

export const submitStyleQuizAnswers = async (
  body: CreateUserStyleQuizBody
): Promise<SubmitStyleQuizAnswersResponse> => {
  try {
    const response = await sdk.client.fetch<SubmitStyleQuizAnswersResponse>(
      "/store/style-quiz",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: body,
      }
    );
    return response;
  } catch (error) {
    console.error("Failed to submit style quiz answers:", error);
    throw error;
  }
};
