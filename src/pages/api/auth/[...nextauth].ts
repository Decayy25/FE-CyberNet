import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import environment from "@/utils/environment";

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
          const res = await fetch("http://localhost:5001/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              identifier: credentials?.identifier,
              password: credentials?.password,
            }),
          });

          const responseData = await res.json();

          if (res.ok && responseData?.success) {
            return {
              id: responseData.data.user?.id || responseData.data.id,
              name: responseData.data.user?.username || "Admin-CyberNet",
              accessToken: responseData.data.token,
            };
          }

          return null;
        } catch (error) {
          console.error("Authorize error:", error);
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
