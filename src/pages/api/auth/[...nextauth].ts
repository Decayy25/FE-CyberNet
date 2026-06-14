import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import environment from "@/utils/environment";
import authService from "@/services/auth.service";

export default NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        identifier: { type: "text" },
        password: { type: "password" },
      },

      async authorize(credentials) {
        try {
          const response = await authService.login({
            identifier: credentials.identifier,
            password: credentials.password,
          });

          console.log("LOGIN RESPONSE:", response.data);

          const data = response.data;

          if (data.success) {
            return {
              id: data.data.id,
              accessToken: data.data.token,
            };
          }

          console.log("LOGIN FAILED:", data);

          return null;
        } catch (error) {
          console.error("AUTHORIZE ERROR:", error);
          return null;
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.user = {
          id: user.id,
          role: user.role,
        };
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.user = token.user;
      return session;
    },
  },

  secret: environment.AUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 1 * 24 * 60 * 60,
  },
});
