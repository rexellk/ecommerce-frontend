import React, { useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/Themed";
import { VStack } from "@/components/ui/vstack";
import {
  RadioGroup,
  Radio,
  RadioIndicator,
  RadioIcon,
  RadioLabel,
} from "@/components/ui/radio";
import { Textarea, TextareaInput } from "@/components/ui/textarea";
import { Button, ButtonText } from "@/components/ui/button";
import { ActivityIndicator } from "react-native";
import { CircleIcon } from "@/components/ui/icon";
import {
  StyleQuizQuestion,
  QUESTION_TYPES,
  FetchStyleQuizQuestionsResponse,
  CreateUserStyleQuizBody,
  SubmitStyleQuizAnswersResponse,
} from "@/types/quiz";
import {
  fetchStyleQuizQuestions,
  submitStyleQuizAnswers,
} from "@/lib/data/quiz";
import { useEffect } from "react";
import { useRouter } from "expo-router";
import {
  CheckboxGroup,
  Checkbox,
  CheckboxIndicator,
  CheckboxIcon,
  CheckboxLabel,
} from "@/components/ui/checkbox";
import { sdk } from "@/services/sdk-client";

type AnswerMap = { [questionId: string]: string | string[] | null };

export default function StyleQuizScreen() {
  const [questions, setQuestions] = useState<StyleQuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // NEW: For navigation and answers
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [current, setCurrent] = useState(0);
  const router = useRouter();
  const [customer, setCustomer] = useState<string | null>(null);

  useEffect(() => {
    sdk.store.customer.retrieve().then(({ customer }) => {
      setCustomer(customer.id);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchStyleQuizQuestions()
      .then((fetched: FetchStyleQuizQuestionsResponse) => {
        if (!cancelled) {
          const loaded = fetched.questions ?? [];
          loaded.sort(
            (a, b) => (a.question_order || 0) - (b.question_order || 0)
          );
          setQuestions(loaded);
          setLoading(false);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError("Failed to load questions.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#7C3AED" />
        <Text>Loading questions...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  // --- HANDLERS ---
  function onSingleSelect(qid: string, val: string) {
    setAnswers((prev) => ({
      ...prev,
      [qid]: val,
    }));
  }
  function onTextChange(qid: string, val: string) {
    setAnswers((prev) => ({
      ...prev,
      [qid]: val,
    }));
  }
  function handleSkip() {
    const q = questions[current];
    setAnswers((prev) => ({
      ...prev,
      [q.id]: q.type === QUESTION_TYPES.SINGLE_SELECT ? null : "",
    }));
    goNext();
  }
  function goNext() {
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
    } else {
      handleSubmit();
    }
  }
  function goPrev() {
    if (current > 0) setCurrent((c) => c - 1);
  }
  const handleSubmit = async () => {
    // Format answers into your API shape
    const responses = questions.map((q) => {
      const ans = answers[q.id];
      if (q.type === QUESTION_TYPES.SINGLE_SELECT) {
        return {
          question_id: q.id,
          selected_options: ans ? [ans as string] : [],
        };
      }
      if (q.type === QUESTION_TYPES.MULTI_SELECT) {
        return {
          question_id: q.id,
          selected_options: Array.isArray(ans) ? ans : [],
        };
      }
      // free-response
      return {
        question_id: q.id,
        free_text_response: Array.isArray(ans) ? ans.join(", ") : ans || "",
      };
    });

    if (!customer) {
      Alert.alert(
        "Error",
        "Customer not loaded yet. Please wait and try again."
      );
      return;
    }

    const body: CreateUserStyleQuizBody = {
      customer_id: customer,
      responses,
    };

    try {
      const response: SubmitStyleQuizAnswersResponse =
        await submitStyleQuizAnswers(body);
      // Show confirmation, route, or display a message
      Alert.alert(
        "Quiz Submitted",
        response?.result && response.result.length > 0
          ? "Your answers were submitted successfully!"
          : "Submission failed. Please try again."
      );
      // Optionally reset UI or navigate away
      setCurrent(0);
      setAnswers({});
      router.push("/(protected)/(legacy)/functionality-test");
    } catch (error) {
      Alert.alert(
        "Submission Error",
        "There was a problem submitting your quiz. Please try again later."
      );
    }
  };

  // --- VALIDATION ---
  const q = questions[current];
  let isAnswered = false;
  if (q) {
    if (
      q.type === QUESTION_TYPES.SINGLE_SELECT ||
      q.type === QUESTION_TYPES.MULTI_SELECT
    ) {
      // For single-select: check if a value is selected
      // For multi-select: check if at least one option is selected
      const ans = answers[q.id];
      isAnswered =
        q.type === QUESTION_TYPES.SINGLE_SELECT
          ? !!ans
          : Array.isArray(ans) && ans.length > 0;
    } else if (q.type === QUESTION_TYPES.FREE_RESPONSE) {
      isAnswered = !!(answers[q.id] && (answers[q.id] as string).trim());
    }
  }

  // --- RENDER ---
  return (
    <View
      style={{ flex: 1, backgroundColor: "#fff", justifyContent: "center" }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
        }}
        keyboardShouldPersistTaps="handled"
      >
        <VStack
          style={{
            paddingHorizontal: 20,
            paddingVertical: 24,
            alignItems: "center",
            justifyContent: "center",
            minHeight: 400,
            gap: 32,
          }}
        >
          <Box
            style={{
              width: "100%",
              maxWidth: 500,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 20,
              backgroundColor: "#f8f8ff",
              borderRadius: 16,
              padding: 20,
            }}
          >
            <Text
              style={{
                fontSize: 22,
                fontWeight: "bold",
                marginBottom: 12,
                textAlign: "center",
              }}
            >
              {q.text}
            </Text>
            {q.help_text && (
              <Text
                style={{
                  color: "#888",
                  fontSize: 15,
                  marginBottom: 14,
                  textAlign: "center",
                }}
              >
                {q.help_text}
              </Text>
            )}
            {q.type === QUESTION_TYPES.SINGLE_SELECT && q.options && (
              <RadioGroup
                value={(answers[q.id] as string) || ""}
                onChange={(val: string) => onSingleSelect(q.id, val)}
              >
                <VStack space="md">
                  {q.options.map((opt) => (
                    <Radio key={opt.id} value={opt.id} size="md">
                      <RadioIndicator>
                        <RadioIcon as={CircleIcon} />
                      </RadioIndicator>
                      <RadioLabel>{opt.option_label}</RadioLabel>
                    </Radio>
                  ))}
                </VStack>
              </RadioGroup>
            )}
            {q.type === QUESTION_TYPES.MULTI_SELECT && q.options && (
              <CheckboxGroup
                value={
                  Array.isArray(answers[q.id])
                    ? (answers[q.id] as string[])
                    : []
                }
                onChange={(vals: string[]) =>
                  setAnswers((prev) => ({
                    ...prev,
                    [q.id]: vals,
                  }))
                }
              >
                <VStack space="md">
                  {q.options.map((opt) => (
                    <Checkbox key={opt.id} value={opt.id} size="md">
                      <CheckboxIndicator>
                        <CheckboxIcon />
                      </CheckboxIndicator>
                      <CheckboxLabel>{opt.option_label}</CheckboxLabel>
                    </Checkbox>
                  ))}
                </VStack>
              </CheckboxGroup>
            )}
            {q.type === QUESTION_TYPES.FREE_RESPONSE && (
              <View style={{ width: "100%", marginTop: 6 }}>
                <Textarea>
                  <TextareaInput
                    value={(answers[q.id] as string) || ""}
                    onChangeText={(text: string) => onTextChange(q.id, text)}
                    placeholder="Type your answer here..."
                    numberOfLines={5}
                    style={{
                      borderWidth: 1,
                      borderColor: "#eee",
                      borderRadius: 8,
                      minHeight: 90,
                      padding: 10,
                      fontSize: 16,
                      textAlignVertical: "top",
                    }}
                  />
                </Textarea>
              </View>
            )}
          </Box>
          <VStack
            style={{
              flexDirection: "row",
              gap: 14,
              justifyContent: "center",
            }}
          >
            <Button
              onPress={goPrev}
              disabled={current === 0}
              style={{
                opacity: current === 0 ? 0.4 : 1,
                minWidth: 90,
                backgroundColor: "#ddd",
                alignItems: "center",
              }}
            >
              <ButtonText style={{ color: "#333" }}>Previous</ButtonText>
            </Button>
            <Button
              onPress={goNext}
              disabled={!isAnswered}
              style={{
                minWidth: 90,
                alignItems: "center",
                backgroundColor: isAnswered ? "#7C3AED" : "#c4b5fd",
              }}
            >
              <ButtonText style={{ color: "#fff" }}>
                {current === questions.length - 1 ? "Submit" : "Next"}
              </ButtonText>
            </Button>
            <Button
              onPress={handleSkip}
              style={{
                minWidth: 90,
                alignItems: "center",
              }}
            >
              <ButtonText style={{ color: "#fff" }}>Skip</ButtonText>
            </Button>
          </VStack>
          <Text style={{ color: "#aaa", marginTop: 10, fontSize: 14 }}>
            Question {current + 1} of {questions.length}
          </Text>
        </VStack>
      </ScrollView>
    </View>
  );
}
