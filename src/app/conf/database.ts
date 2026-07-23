export const DBS = {
  MASTER: {
    DATABASE: "dx",
    HOST: (process.env.DB_MASTER as string).split(" "),
    USER: process.env.DB_USER as string,
    PASS: process.env.DB_PASS as string,
  },
  SLAVE: {
    DATABASE: "dx",
    HOST: (process.env.DB_SLAVE as string).split(" "),
    USER: process.env.DB_USER as string,
    PASS: process.env.DB_PASS as string,
  },
  POINT_MASTER: {
    DATABASE: "point",
    HOST: (process.env.DB_POINT_MASTER as string).split(" "),
    USER: process.env.DB_POINT_USER as string,
    PASS: process.env.DB_POINT_PASS as string,
  },
  POINT_SLAVE: {
    DATABASE: "point",
    HOST: (process.env.DB_POINT_SLAVE as string).split(" "),
    USER: process.env.DB_POINT_USER as string,
    PASS: process.env.DB_POINT_PASS as string,
  },
  SERVER_MASTER: {
    DATABASE: "server",
    HOST: (process.env.DB_SERVER_MASTER as string).split(" "),
    USER: process.env.DB_SERVER_USER as string,
    PASS: process.env.DB_SERVER_PASS as string,
  },
  SERVER_SLAVE: {
    DATABASE: "server",
    HOST: (process.env.DB_SERVER_SLAVE as string).split(" "),
    USER: process.env.DB_SERVER_USER as string,
    PASS: process.env.DB_SERVER_PASS as string,
  },
  FBB_SLAVE: {
    DATABASE: "fanblebee",
    HOST: (process.env.DB_FBB_SLAVE as string).split(" "),
    USER: process.env.DB_FBB_USER as string,
    PASS: process.env.DB_FBB_PASS as string,
  },
}
