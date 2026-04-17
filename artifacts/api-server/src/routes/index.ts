import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import booksRouter from "./books";
import issuesRouter from "./issues";
import usersRouter from "./users";
import finesRouter from "./fines";
import reservationsRouter from "./reservations";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(booksRouter);
router.use(issuesRouter);
router.use(usersRouter);
router.use(finesRouter);
router.use(reservationsRouter);
router.use(dashboardRouter);

export default router;
