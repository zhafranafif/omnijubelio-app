import { Type, type Static } from "@sinclair/typebox";


export const LoginBodySchema = Type.Object({
    email: Type.String({ format: "email" }),
    password: Type.String({ minLength: 6, maxLength: 20 }),
}, {additionalProperties: false})

export type LoginBody = Static<typeof LoginBodySchema>

export const LoginResponse = Type.Object({
    message: Type.String(),
    token: Type.String()
})

export const RegisterBodySchema = Type.Object({
    name: Type.String({
        minLength: 1,
        maxLength: 50,
        pattern: "\\S(?:.*\\S)?",
    }),
    email: Type.String({ format: "email" }),
    password: Type.String({ minLength: 6, maxLength: 20 })
}, {additionalProperties: false})

export type RegisterBody = Static<typeof RegisterBodySchema>

export const RegisterResponse = Type.Object({
    id: Type.Integer(),
    email: Type.String(),
    name: Type.String(),
})

export const MessageResponseSchema = Type.Object({
    message: Type.String()
});