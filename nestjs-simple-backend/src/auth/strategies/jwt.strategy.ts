import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private prisma: PrismaService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
        });
    }

    async validate(payload: any) {
        try {
            const user = await this.prisma.userAccount.findUnique({
                where: { id: BigInt(payload.sub) },
                include: { role: true },
            });

            if (!user) {
                throw new UnauthorizedException();
            }

            return {
                id: user.id.toString(),
                email: user.email,
                name: user.name,
                role: user.role,
            };
        } catch (error) {
            // Handle BigInt conversion errors (e.g., when JWT has UUID instead of BigInt)
            throw new UnauthorizedException('Invalid token format');
        }
    }
}
