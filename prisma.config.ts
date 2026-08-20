export default {
  datasource: {
    url: process.env.DATABASE_URL || "postgresql://pudim_admin:pudim123@localhost:5432/cade_meu_pudim?schema=public",
  },
};