import AdminDashboardPage from "../page/AdminDashboardPage.js";
import ChapterDisplayPage from "../page/ChapterDisplayPage.js";
import LoginPage from "../page/LoginPage.js";
import QuizDisplayPage from "../page/QuizDisplayPage.js";
import QuizResultPage from "../page/QuizResultPage.js";
import RegisterPage from "../page/RegisterPage.js";
import ScorePage from "../page/ScorePage.js";
import SubjectDisplayPage from "../page/SubjectDisplayPage.js";
import Summary from "../page/Summary.js";
import UdasboardPage from "../page/UdasboardPage.js";
import UsersPage from "../page/UsersPage.js";
import HomePage from "../page/HomePage.js";

import store from "./store.js";
import ManageChaptersPage from "../page/ManageChaptersPage.js";
import ChapterQuizzesPage from "../page/ChapterQuizzesPage.js";
import QuizQustionsPage from "../page/QuizQustionsPage.js";
import AdminSummary from "../page/AdminSummary.js";

const routes = [
  { path: "/", component: HomePage },
  { path: "/login", component: LoginPage },
  { path: "/register", component: RegisterPage },

  {
    path: "/udashboard",
    component: UdasboardPage,
    meta: { requiresLogin: true, role: "user" },
  },
  {
    path: "/subject/:id",
    component: SubjectDisplayPage,
    props: true,
    meta: { requiresLogin: true, role: "user" },
  },
  {
    path: "/subject/:id/chapters",
    component: SubjectDisplayPage,
    props: true,
    meta: { requiresLogin: true, role: "user" },
  },
  {
    path: "/subject/:id/chapters/:chapter_id",
    component: ChapterDisplayPage,
    props: true,
    meta: { requiresLogin: true, role: "user" },
  },
  {
    path: "/subject/:id/chapters/:chapter_id/quiz/:quiz_id",
    component: QuizDisplayPage,
    props: true,
    meta: { requiresLogin: true, role: "user" },
  },
  {
    path: "/quiz/:quiz_id/result",
    component: QuizResultPage,
    props: true,
    meta: { requiresLogin: true, role: "user" },
  },

  {
    path: "/my-scores",
    component: ScorePage,
    meta: { requiresLogin: true, role: "user" },
  },
  {
    path: "/summary",
    component: Summary,
    meta: { requiresLogin: true, role: "user" },
  },

  {
    path: "/admin-dashboard",
    component: AdminDashboardPage,
    meta: { requiresLogin: true, role: "admin" },
  },
  {
    path: "/users",
    component: UsersPage,
    meta: { requiresLogin: true, role: "admin" },
  },
  {
    path: "/subject/:id/manage",
    name: "ManageChapters",
    component: ManageChaptersPage,
    meta: { requiresLogin: true, role: "admin" },
  },
  {
    path: "/chapter/:chapterId/quiz",
    name: "ChapterQuizzes",
    component: ChapterQuizzesPage,
  },
  {
    path: "/quiz/:id/questions",
    name: "QuizQuestions",
    component: QuizQustionsPage,
  },
  {
    path: "/stats",
    name: "AdminSummary",
    component: AdminSummary,
  },
];

const router = new VueRouter({
  routes,
});

//navigation guards
router.beforeEach((to, from, next) => {
  if (to.matched.some((record) => record.meta.requiresLogin)) {
    if (!store.state.loggedIn) {
      next({ path: "/login" });
    } else if (to.meta.role && to.meta.role != store.state.role) {
      alert("role not authorized");
      next({ path: "/" });
    } else {
      next();
    }
  } else {
    next();
  }
});

export default router;
