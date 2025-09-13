'use client'

import {
  Box,
  Button,
  Container,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Text,
  useToast,
  FormErrorMessage,
} from '@chakra-ui/react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import type { LoginForm } from '@/types'

const schema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().required('Password is required'),
})

const loginUser = async (data: LoginForm) => {
  const response = await api.post('/auth/login', data)
  return response.data
}

export default function LoginPage() {
  const router = useRouter()
  const toast = useToast()
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: yupResolver(schema),
  })

  const { mutate: login, isPending } = useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      router.push('/dashboard')
    },
    onError: (error: any) => {
      // Mock login for testing (remove when backend is ready)
      if (error.code === 'ERR_NETWORK') {
        const mockUser = { 
          id: '1', 
          email: 'admin@test.com', 
          firstName: 'Admin', 
          lastName: 'User', 
          role: 'admin' as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        localStorage.setItem('token', 'mock-token')
        localStorage.setItem('user', JSON.stringify(mockUser))
        router.push('/dashboard')
        return
      }
      
      toast({
        title: 'Login Failed',
        description: error.response?.data?.message || 'Invalid credentials',
        status: 'error',
        duration: 3000,
      })
    },
  })

  const onSubmit = (data: LoginForm) => {
    login(data)
  }

  return (
    <Container maxW="md" py={20}>
      <Box p={8} borderWidth={1} borderRadius="lg" boxShadow="lg">
        <Text fontSize="2xl" mb={6} textAlign="center" fontWeight="bold">
          Login to Excel CRM
        </Text>
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <VStack spacing={4}>
            <FormControl isInvalid={!!errors.email}>
              <FormLabel>Email</FormLabel>
              <Input {...register('email')} type="email" />
              <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={!!errors.password}>
              <FormLabel>Password</FormLabel>
              <Input {...register('password')} type="password" />
              <FormErrorMessage>{errors.password?.message}</FormErrorMessage>
            </FormControl>

            <Button
              type="submit"
              width="full"
              isLoading={isPending}
              loadingText="Signing in..."
            >
              Sign In
            </Button>
          </VStack>
        </form>
      </Box>
    </Container>
  )
}