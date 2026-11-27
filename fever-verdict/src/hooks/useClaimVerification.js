import { useCallback, useEffect, useRef, useState } from "react";
import {
  PROCESSING_STEP_INTERVAL_MS,
  REQUEST_DELAY_MS,
  SKELETON_DELAY_MS,
  THINKING_STEPS,
} from "../constants/appConstants";
import { useHistory } from "./useHistory";
import { verifyClaim as requestVerification } from "../services/verificationService";

export function useClaimVerification() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [error, setError] = useState("");
  const { history, addHistoryItem } = useHistory();
  const timerIds = useRef([]);
  const requestId = useRef(0);
  const abortController = useRef(null);

  const clearTimers = useCallback(() => {
    timerIds.current.forEach((timerId) => window.clearTimeout(timerId));
    timerIds.current = [];
  }, []);

  const cancelVerification = useCallback(() => {
    requestId.current += 1;
    clearTimers();
    abortController.current?.abort();
    abortController.current = null;
    setLoading(false);
    setShowSkeleton(false);
  }, [clearTimers]);

  useEffect(() => {
    return () => {
      requestId.current += 1;
      timerIds.current.forEach((timerId) => window.clearTimeout(timerId));
      abortController.current?.abort();
    };
  }, []);

  const verifyClaim = useCallback(
    (claim) => {
      const trimmedClaim = claim.trim();

      if (!trimmedClaim) {
        return;
      }

      cancelVerification();
      const currentRequestId = requestId.current;
      const controller = new AbortController();
      abortController.current = controller;

      setError("");
      setResult(null);
      setLoading(true);
      setThinkingStep(0);
      setShowSkeleton(false);

      THINKING_STEPS.forEach((_, index) => {
        const timerId = window.setTimeout(() => {
          if (requestId.current === currentRequestId) {
            setThinkingStep(index);
          }
        }, index * PROCESSING_STEP_INTERVAL_MS);

        timerIds.current.push(timerId);
      });

      const skeletonTimer = window.setTimeout(() => {
        if (requestId.current === currentRequestId) {
          setShowSkeleton(true);
        }
      }, SKELETON_DELAY_MS);
      timerIds.current.push(skeletonTimer);

      const requestTimer = window.setTimeout(async () => {
        try {
          const verifiedResult = await requestVerification(
            trimmedClaim,
            controller.signal,
          );

          if (requestId.current !== currentRequestId) {
            return;
          }

          setResult(verifiedResult);
          addHistoryItem({ claim: trimmedClaim, result: verifiedResult });
        } catch (requestError) {
          if (
            requestId.current === currentRequestId &&
            requestError.name !== "AbortError"
          ) {
            setError(
              requestError.message ||
                "Something went wrong while verifying this claim.",
            );
          }
        } finally {
          if (requestId.current === currentRequestId) {
            setShowSkeleton(false);
            setLoading(false);
          }
        }
      }, REQUEST_DELAY_MS);
      timerIds.current.push(requestTimer);
    },
    [addHistoryItem, cancelVerification],
  );

  const showSavedResult = useCallback(
    (savedResult) => {
      cancelVerification();
      setError("");
      setResult(savedResult);
    },
    [cancelVerification],
  );

  const clearResult = useCallback(() => {
    cancelVerification();
    setError("");
    setResult(null);
  }, [cancelVerification]);

  return {
    result,
    loading,
    thinkingStep,
    showSkeleton,
    error,
    history,
    verifyClaim,
    showSavedResult,
    clearResult,
    cancelVerification,
  };
}
