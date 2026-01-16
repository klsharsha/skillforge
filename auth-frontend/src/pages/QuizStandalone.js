import React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import QuizComponent from "../components/QuizComponent";

export default function QuizStandalone() {
  const { quizId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const topicId = searchParams.get("topicId") ? parseInt(searchParams.get("topicId"), 10) : null;
  const category = searchParams.get("category")?.toUpperCase() || "ALL";
  const returnTo = searchParams.get("returnTo") || null;

  return (
    <div className="page" style={{ paddingTop: "24px" }}>
      <button
        className="btn btn-ghost"
        onClick={() => (returnTo ? navigate(returnTo) : navigate(-1))}
        style={{ marginBottom: "12px" }}
      >
        ← Back
      </button>
      <QuizComponent
        quizId={quizId}
        topicId={topicId}
        defaultCategory={category}
        onComplete={(res) => {
          console.log('Quiz completed with result:', res);
          // Delay 2 sec to let result card display before navigating
          setTimeout(() => {
            console.log('Navigating to dashboard with from=quiz parameter');
            navigate('/student-dashboard?from=quiz');
          }, 2000);
        }}
      />
    </div>
  );
}
