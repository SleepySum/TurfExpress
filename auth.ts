import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID ?? '',
      clientSecret: process.env.AUTH_GOOGLE_SECRET ?? '',
    }),
  ],
  trustHost: true,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.name = user.name ?? token.name;
        token.email = user.email ?? token.email;
        token.picture = user.image ?? token.picture;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.name = typeof token.name === 'string' ? token.name : session.user.name ?? '';
        session.user.email = typeof token.email === 'string' ? token.email : session.user.email ?? '';
        session.user.image =
          typeof token.picture === 'string' ? token.picture : session.user.image ?? '';
      }
      return session;
    },
  },
});
