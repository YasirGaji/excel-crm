'use client'

import { useState } from 'react'
import {
  Box,
  Container,
  Heading,
  VStack,
  HStack,
  Input,
  Button,
  Text,
  Card,
  CardBody,
  Flex,
  Avatar,
  Spinner,
} from '@chakra-ui/react'
import { useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'

interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
}

const sendMessage = async (message: string) => {
  const response = await api.post('/ai/chat', { message })
  return response.data
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')

  const { mutate: sendAIMessage, isPending } = useMutation({
    mutationFn: sendMessage,
    onSuccess: (data) => {
      const assistantMessage: Message = {
        id: Date.now().toString() + '-assistant',
        content: data.response,
        role: 'assistant',
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, assistantMessage])
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      role: 'user',
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    sendAIMessage(inputValue)
    setInputValue('')
  }

  return (
    <Container maxW="container.md" py={8}>
      <VStack spacing={6} align="stretch">
        <HStack justifyContent="space-between">
          <Heading>AI Assistant</Heading>
          <Button as="a" href="/dashboard" variant="outline">
            Back to Dashboard
          </Button>
        </HStack>

        <Text color="gray.600">
          Ask questions about your courses, assignments, or get study help!
        </Text>

        <Box
          height="500px"
          overflowY="auto"
          border="1px solid"
          borderColor="gray.200"
          borderRadius="md"
          p={4}
        >
          {messages.length === 0 ? (
            <Flex align="center" justify="center" height="100%">
              <Text color="gray.500">Start a conversation with the AI assistant</Text>
            </Flex>
          ) : (
            <VStack spacing={4} align="stretch">
              {messages.map((message) => (
                <Card
                  key={message.id}
                  variant={message.role === 'user' ? 'filled' : 'outline'}
                  bg={message.role === 'user' ? 'blue.50' : 'gray.50'}
                >
                  <CardBody>
                    <HStack align="start" spacing={3}>
                      <Avatar
                        size="sm"
                        name={message.role === 'user' ? 'You' : 'AI'}
                        bg={message.role === 'user' ? 'blue.500' : 'green.500'}
                      />
                      <Box flex={1}>
                        <Text fontWeight="semibold" fontSize="sm" color="gray.600">
                          {message.role === 'user' ? 'You' : 'AI Assistant'}
                        </Text>
                        <Text mt={1}>{message.content}</Text>
                        <Text fontSize="xs" color="gray.500" mt={2}>
                          {message.timestamp.toLocaleTimeString()}
                        </Text>
                      </Box>
                    </HStack>
                  </CardBody>
                </Card>
              ))}
              {isPending && (
                <Card variant="outline" bg="gray.50">
                  <CardBody>
                    <HStack align="start" spacing={3}>
                      <Avatar size="sm" name="AI" bg="green.500" />
                      <Box flex={1}>
                        <Text fontWeight="semibold" fontSize="sm" color="gray.600">
                          AI Assistant
                        </Text>
                        <HStack mt={1}>
                          <Spinner size="sm" />
                          <Text>Thinking...</Text>
                        </HStack>
                      </Box>
                    </HStack>
                  </CardBody>
                </Card>
              )}
            </VStack>
          )}
        </Box>

        <Box as="form" onSubmit={handleSubmit}>
          <HStack spacing={2}>
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your message here..."
              disabled={isPending}
            />
            <Button
              type="submit"
              isLoading={isPending}
              disabled={!inputValue.trim()}
              colorScheme="blue"
            >
              Send
            </Button>
          </HStack>
        </Box>
      </VStack>
    </Container>
  )
}