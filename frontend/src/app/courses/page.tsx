'use client'

import { useEffect, useState } from 'react'
import {
  Box,
  Container,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Button,
  VStack,
  HStack,
  Text,
  Badge,
  useToast,
} from '@chakra-ui/react'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import type { Course, User, UserRole } from '@/types'

const fetchCourses = async (): Promise<Course[]> => {
  const response = await api.get('/courses')
  return response.data
}

export default function CoursesPage() {
  const router = useRouter()
  const toast = useToast()
  const [user, setUser] = useState<User | null>(null)

  const { data: courses = [], isLoading, error } = useQuery({
    queryKey: ['courses'],
    queryFn: fetchCourses,
  })

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    
    if (!token || !userData) {
      router.push('/login')
      return
    }
    
    try {
      const parsedUser = JSON.parse(userData) as User
      setUser(parsedUser)
    } catch (error) {
      router.push('/login')
    }
  }, [router])

  if (error) {
    toast({
      title: 'Error',
      description: 'Failed to load courses',
      status: 'error',
    })
  }

  if (!user) {
    return <Box>Loading...</Box>
  }

  const canManage = user.role === 'admin' || user.role === 'lecturer'
  
  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={6} align="stretch">
        <HStack justifyContent="space-between">
          <Heading>Courses</Heading>
          <HStack>
            <Button as="a" href="/dashboard" variant="outline">
              Back to Dashboard
            </Button>
            {canManage && (
              <Button colorScheme="blue">
                Add Course
              </Button>
            )}
          </HStack>
        </HStack>

        {isLoading ? (
          <Text>Loading courses...</Text>
        ) : courses.length === 0 ? (
          <Text>No courses found.</Text>
        ) : (
          <Box overflowX="auto">
            <Table variant="simple">
              <Thead>
                <Tr>
                  <Th>Course Code</Th>
                  <Th>Title</Th>
                  <Th>Description</Th>
                  {user.role === 'admin' && <Th>Lecturer</Th>}
                  {user.role === 'admin' && <Th>Students</Th>}
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {courses.map((course) => (
                  <Tr key={course.id}>
                    <Td>
                      <Badge colorScheme="blue">{course.code}</Badge>
                    </Td>
                    <Td fontWeight="semibold">{course.title}</Td>
                    <Td maxW="300px" isTruncated>
                      {course.description}
                    </Td>
                    {user.role === 'admin' && (
                      <Td>
                        {course.lecturer ? (
                          `${course.lecturer.firstName} ${course.lecturer.lastName}`
                        ) : (
                          'Unassigned'
                        )}
                      </Td>
                    )}
                    {user.role === 'admin' && (
                      <Td>{course.students?.length || 0}</Td>
                    )}
                    <Td>
                      <HStack spacing={2}>
                        <Button size="sm" colorScheme="green">
                          View
                        </Button>
                        {canManage && (
                          <>
                            <Button size="sm" colorScheme="orange">
                              Edit
                            </Button>
                            {user.role === 'admin' && (
                              <Button size="sm" colorScheme="red">
                                Delete
                              </Button>
                            )}
                          </>
                        )}
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        )}
      </VStack>
    </Container>
  )
}