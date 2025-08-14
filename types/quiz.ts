export enum QUESTION_TYPES {
  FREE_RESPONSE = "free-response",
  SINGLE_SELECT = "single-select",
  MULTI_SELECT = "multi-select"
}

// structure of a style quiz question
export type StyleQuizQuestion = {
  id: string;
  text: string;
  help_text?: string;
  question_order: number;
  type: QUESTION_TYPES
  options: Array<{
    id: string;
    option_label: string;
    option_value: string;
  }>;
};

// Structure of GET api call response
export type FetchStyleQuizQuestionsResponse = {
  questions: StyleQuizQuestion[];
  count: number;
  limit: number;
  offset: number;
};

// Structure of POST api call body
export type CreateUserStyleQuizBody = {
  customer_id: string;
  responses: Array<{
    question_id: string;
    selected_options?: string[]; // Present if question is single-/multi-select
    free_text_response?: string; // Present if question is free-response
  }>;
};

export type SubmitStyleQuizAnswersResponse = {
  result: Array<{
    customer_id: string;
    user_style_quiz_response_id: string;
    customer: {
      id: string;
    };
    user_style_quiz_response: {
      id: string;
      question_id: string;
      question: {
        id: string;
      };
      free_text_response: string | null;
      created_at: string;
      updated_at: string;
      deleted_at: string | null;
    };
  }>;
};