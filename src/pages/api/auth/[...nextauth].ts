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

      // async authorize(credentials) {
      //   try {
      //     const res = await authService.login({
      //       identifier: credentials?.identifier,
      //       password: credentials?.password
      //     })

      //     const responseData = res.json();

      //     if (res.ok && responseData?.success) {
      //       return {
      //         id: responseData.data.user?.id || responseData.data.id,
      //         name: responseData.data.user?.username || "Admin-CyberNet",
      //         accessToken: responseData.data.token,
      //       };
      //     }

      //     return null;
      //   } catch (error) {
      //     console.error("Authorize error:", error);
      //     return null;
      //   }
      // },

      async authorize(credentials) {
        try {
          const response = await authService.login({
            identifier: credentials?.identifier,
            password: credentials?.password,
          });

          const data = response.data;

          if (data.success) {
            return {
              id: data.data.id,
              accessToken: data.data.token,
            };
          }

          return null;
        } catch {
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
