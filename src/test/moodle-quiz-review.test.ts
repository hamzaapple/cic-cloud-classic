// // @vitest-environment node
// import { describe, it, expect } from "vitest";
// import {
//   parseQuizViewPage,
//   parseQuizReviewHtml,
//   parseReviewOrQuizUrl,
//   buildQuizReviewPdf,
//   buildQuizReviewTextSummary,
// } from "../moodle-quiz-review";
// import { findExistingQuizReviewMatch } from "../moodle-sync-worker";
//
// describe("Moodle Quiz Review Parser & PDF Builder", () => {
//   it("parses review.php and view.php URLs cleanly", () => {
//     expect(
//       parseReviewOrQuizUrl("https://learn3.sha.edu.eg/mod/quiz/review.php?attempt=274614&cmid=10625")
//     ).toEqual({
//       kind: "review",
//       attemptId: "274614",
//       cmid: "10625",
//       url: "https://learn3.sha.edu.eg/mod/quiz/review.php?attempt=274614&cmid=10625",
//     });
//
//     expect(parseReviewOrQuizUrl("https://learn3.sha.edu.eg/mod/quiz/view.php?id=10625")).toEqual({
//       kind: "view",
//       cmid: "10625",
//       url: "https://learn3.sha.edu.eg/mod/quiz/view.php?id=10625",
//     });
//
//     expect(parseReviewOrQuizUrl("https://example.com/other")).toBeNull();
//   });
//
//   it("detects Not permitted vs available Review link on quiz view.php", () => {
//     const notPermittedHtml = `
//       <div><strong>Closed:</strong> Saturday, 12 December 2026, 11:59 PM</div>
//       <table class="generaltable quizattemptsummary">
//         <thead><tr><th>State</th><th>Review</th></tr></thead>
//         <tbody>
//           <tr class="lastrow">
//             <td>Finished<span class="statedetails">Submitted Saturday, 12 December 2026, 11:32 PM</span></td>
//             <td><span class="noreviewmessage">Not permitted</span></td>
//           </tr>
//         </tbody>
//       </table>
//     `;
//     const blocked = parseQuizViewPage(notPermittedHtml, "https://learn3.sha.edu.eg", "10625");
//     expect(blocked.hasFinishedAttempt).toBe(true);
//     expect(blocked.reviewNotPermitted).toBe(true);
//     expect(blocked.bestReviewAttempt).toBeNull();
//     expect(blocked.closedText).toContain("12 December 2026");
//
//     const openHtml = `
//       <table class="generaltable quizattemptsummary">
//         <thead><tr><th>State</th><th>Marks / 100.00</th><th>Grade / 10.00</th><th>Review</th></tr></thead>
//         <tbody>
//           <tr class="bestrow lastrow">
//             <td>Finished<span class="statedetails">Submitted Saturday, 12 December 2026, 11:32 PM</span></td>
//             <td>99.00</td>
//             <td>9.90</td>
//             <td><a href="https://learn3.sha.edu.eg/mod/quiz/review.php?attempt=274614&amp;cmid=10625">Review</a></td>
//           </tr>
//         </tbody>
//       </table>
//     `;
//     const open = parseQuizViewPage(openHtml, "https://learn3.sha.edu.eg", "10625");
//     expect(open.hasFinishedAttempt).toBe(true);
//     expect(open.reviewNotPermitted).toBe(false);
//     expect(open.bestReviewAttempt).not.toBeNull();
//     expect(open.bestReviewAttempt?.attemptId).toBe("274614");
//     expect(open.bestReviewAttempt?.marksText).toBe("99.00");
//     expect(open.bestReviewAttempt?.gradeText).toBe("9.90");
//     expect(open.bestReviewAttempt?.reviewUrl).toBe(
//       "https://learn3.sha.edu.eg/mod/quiz/review.php?attempt=274614&cmid=10625"
//     );
//   });
//
//   it("extracts multichoice, truefalse, shortanswer, match, nested qtext divs, marks & rightanswer", async () => {
//     const sampleReviewHtml = `
//       <!doctype html>
//       <html>
//       <head><title>Term Quiz 1: Attempt review</title></head>
//       <body class="path-mod-quiz course-1300 cmid-10625">
//         <h1>Term Quiz 1</h1>
//         <table class="generaltable generalbox quizreviewsummary">
//           <tbody>
//             <tr><th>Started on</th><td>Saturday, 12 December 2026, 10:10 PM</td></tr>
//             <tr><th>State</th><td>Finished</td></tr>
//             <tr><th>Completed on</th><td>Saturday, 12 December 2026, 11:32 PM</td></tr>
//             <tr><th>Marks</th><td>99.00/100.00</td></tr>
//             <tr><th>Grade</th><td>9.90 out of 10.00 (99%)</td></tr>
//           </tbody>
//         </table>
//
//         <div id="question-999-1" class="que multichoice deferredfeedback complete">
//           <div class="info">
//             <h3 class="no">Question <span class="qno">1</span></h3>
//             <div class="state">Complete</div>
//             <div class="grade">Mark 1.00 out of 1.00</div>
//           </div>
//           <div class="content">
//             <div class="formulation clearfix">
//               <div class="qtext"><div><p>Which SeekOrigin sets reference to start? (x &le; 10 &rarr; OK)</p></div></div>
//               <div class="ablock">
//                 <div class="answer">
//                   <div class="r0">
//                     <input type="radio" disabled="disabled" value="0" />
//                     <div data-region="answer-label"><span class="answernumber">a. </span><div>SeekOrigin.Top</div></div>
//                   </div>
//                   <div class="r1">
//                     <input type="radio" disabled="disabled" value="1" checked="checked" />
//                     <div data-region="answer-label"><span class="answernumber">b. </span><div>SeekOrigin.Begin</div></div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//
//         <div id="question-999-2" class="que truefalse deferredfeedback incorrect">
//           <div class="info">
//             <h3 class="no">Question <span class="qno">2</span></h3>
//             <div class="state">Incorrect</div>
//             <div class="grade">Mark 0.00 out of 1.00</div>
//           </div>
//           <div class="content">
//             <div class="formulation clearfix">
//               <div class="qtext"><p>StreamReader.Seek is always safe.</p></div>
//               <div class="ablock">
//                 <div class="answer">
//                   <div class="r0 incorrect">
//                     <input type="radio" disabled="disabled" checked="checked" />
//                     <label>True</label>
//                   </div>
//                   <div class="r1">
//                     <input type="radio" disabled="disabled" />
//                     <label>False</label>
//                   </div>
//                 </div>
//               </div>
//             </div>
//             <div class="outcome clearfix">
//               <div class="feedback">
//                 <div class="rightanswer">The correct answer is 'False'.</div>
//                 <div class="generalfeedback">Text readers buffer decoded chars internally.</div>
//               </div>
//             </div>
//           </div>
//         </div>
//
//         <div id="question-999-3" class="que shortanswer deferredfeedback correct">
//           <div class="info">
//             <h3 class="no">Question <span class="qno">3</span></h3>
//             <div class="state">Correct</div>
//             <div class="grade">Mark 1.00 out of 1.00</div>
//           </div>
//           <div class="content">
//             <div class="formulation clearfix">
//               <div class="qtext"><p>What is the complexity of hashing average lookup?</p></div>
//               <div class="ablock">
//                 <span class="answer"><input type="text" value="O(1)" readonly="readonly" /></span>
//               </div>
//             </div>
//             <div class="outcome">
//               <div class="rightanswer">The correct answer is: O(1)</div>
//             </div>
//           </div>
//         </div>
//       </body>
//       </html>
//     `;
//
//     const { review } = parseQuizReviewHtml(
//       sampleReviewHtml,
//       "https://learn3.sha.edu.eg/mod/quiz/review.php?attempt=274614&cmid=10625"
//     );
//
//     expect(review.moodleCourseId).toBe("1300");
//     expect(review.cmid).toBe("10625");
//     expect(review.quizTitle).toBe("Term Quiz 1");
//     expect(review.marks).toBe("99.00/100.00");
//     expect(review.grade).toBe("9.90 out of 10.00 (99%)");
//     expect(review.hasGradedAnswers).toBe(true);
//     expect(review.questions).toHaveLength(3);
//
//     // Q1: Mark 1.00 out of 1.00 promotes status -> correct and selected option -> isCorrect
//     expect(review.questions[0].status).toBe("correct");
//     expect(review.questions[0].options[1].isSelected).toBe(true);
//     expect(review.questions[0].options[1].isCorrect).toBe(true);
//
//     // Q2: Incorrect selection True, rightanswer 'False' promotes False -> isCorrect
//     expect(review.questions[1].status).toBe("incorrect");
//     expect(review.questions[1].options[0].isIncorrect).toBe(true);
//     expect(review.questions[1].options[1].isCorrect).toBe(true);
//     expect(review.questions[1].rightAnswer).toBe("'False'.");
//     expect(review.questions[1].generalFeedback).toContain("buffer decoded chars");
//
//     // Q3: Short answer extracted
//     expect(review.questions[2].userAnswer).toBe("O(1)");
//     expect(review.questions[2].rightAnswer).toBe("O(1)");
//
//     // Build PDF and verify valid PDF header & non-empty bytes
//     const pdfBytes = await buildQuizReviewPdf(review, { courseName: "File Processing (CS 221)" });
//     expect(pdfBytes.byteLength).toBeGreaterThan(1500);
//     const header = new TextDecoder().decode(pdfBytes.slice(0, 5));
//     expect(header).toBe("%PDF-");
//
//     // Text summary works cleanly
//     const txt = buildQuizReviewTextSummary(review, "File Processing (CS 221)");
//     expect(txt).toContain("SeekOrigin.Begin");
//     expect(txt).toContain("O(1)");
//   });
//
//   it("strictly distinguishes Term Quiz 1 from Quiz 1 - Model Answer while matching Sheet_02", () => {
//     const existingMaterials = [
//       {
//         id: "mat-q1",
//         title: "Quiz 1 - Model Answer",
//         pdf_display_name: "Quiz 1 - Answer",
//         pdf_url: "https://pub-xxx.r2.dev/quiz1.pdf",
//         category_id: "fef4fb8d-55d2-4240-86ce-056f8bed6733",
//       },
//       {
//         id: "mat-s2",
//         title: "Sheet 2 - Model answer",
//         pdf_display_name: "Sheet 2 Answers",
//         pdf_url: "https://pub-xxx.r2.dev/sheet2.pdf",
//         category_id: "2dd09cfb-0438-4d5c-acb9-7e55fa6b0a5f",
//       },
//     ];
//
//     // Term Quiz 1 must NOT falsely match Quiz 1 - Model Answer!
//     expect(findExistingQuizReviewMatch(existingMaterials, "Term Quiz 1", "10625")).toBeNull();
//
//     // Quiz 1 Introduction... SHOULD match Quiz 1 - Model Answer
//     expect(
//       findExistingQuizReviewMatch(existingMaterials, "Quiz 1 Introduction to File Management", "10269")?.id
//     ).toBe("mat-q1");
//
//     // Sheet_02 SHOULD match Sheet 2 - Model answer
//     expect(findExistingQuizReviewMatch(existingMaterials, "Sheet_02", "10346")?.id).toBe("mat-s2");
//   });
// });
//