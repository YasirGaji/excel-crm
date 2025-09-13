'use client'

import { useEffect, useState } from 'react'
import {
  Box,
  Container,
  Heading,
  Grid,
  Card,
  CardHeader,
  CardBody,
  Text,
  VStack,
  Button,
  useToast,
} from '@chakra-ui/react'
import { useRouter } from 'next/navigation'
import type { User, UserRole } from '@/types'

const StudentDashboard = ({ user }: { user: User }) => (
  <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
    <Card>
      <CardHeader>
        <Heading size="md">My Courses</Heading>
      </CardHeader>
      <CardBody>
        <Text>View your enrolled courses and assignments</Text>
        <Button mt={4} as="a" href="/courses">
          View Courses
        </Button>
      </CardBody>
    </Card>
    
    <Card>
      <CardHeader>
        <Heading size="md">My Grades</Heading>
      </CardHeader>
      <CardBody>
        <Text>Check your latest grades and feedback</Text>
        <Button mt={4} colorScheme="blue">
          View Grades
        </Button>
      </CardBody>
    </Card>
  </Grid>
)

const LecturerDashboard = ({ user }: { user: User }) => (
  <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
    <Card>
      <CardHeader>
        <Heading size="md">My Courses</Heading>
      </CardHeader>
      <CardBody>
        <Text>Manage your courses and students</Text>
        <Button mt={4} as="a" href="/courses">
          Manage Courses
        </Button>
      </CardBody>
    </Card>
    
    <Card>
      <CardHeader>
        <Heading size="md">Grade Assignments</Heading>
      </CardHeader>
      <CardBody>
        <Text>Review and grade student submissions</Text>
        <Button mt={4} colorScheme="green">
          Grade Assignments
        </Button>
      </CardBody>
    </Card>
  </Grid>
)

const AdminDashboard = ({ user }: { user: User }) => (
  <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={6}>
    <Card>
      <CardHeader>
        <Heading size="md">User Management</Heading>
      </CardHeader>
      <CardBody>
        <Text>Manage students, lecturers, and administrators</Text>
        <Button mt={4} colorScheme="red">
          Manage Users
        </Button>
      </CardBody>
    </Card>
    
    <Card>
      <CardHeader>
        <Heading size="md">Course Management</Heading>
      </CardHeader>
      <CardBody>
        <Text>Create and manage all courses</Text>
        <Button mt={4} as="a" href="/courses">
          Manage Courses
        </Button>
      </CardBody>
    </Card>
    
    <Card>
      <CardHeader>
        <Heading size="md">System Analytics</Heading>
      </CardHeader>
      <CardBody>
        <Text>View system usage and performance metrics</Text>
        <Button mt={4} colorScheme="purple">
          View Analytics
        </Button>
      </CardBody>
    </Card>
  </Grid>
)

const dashboardComponents: Record<UserRole, React.ComponentType<{ user: User }>> = {
  student: StudentDashboard,
  lecturer: LecturerDashboard,
  admin: AdminDashboard,
}

export default function DashboardPage() {
  const router = useRouter()
  const toast = useToast()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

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
      toast({
        title: 'Error',
        description: 'Invalid user data',
        status: 'error',
      })
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }, [router, toast])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  if (loading) {
    return <Box>Loading...</Box>
  }

  if (!user) {
    return null
  }

  const DashboardComponent = dashboardComponents[user.role]

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Heading>
            Welcome back, {user.firstName} {user.lastName}
          </Heading>
          <Button onClick={handleLogout} variant="outline">
            Logout
          </Button>
        </Box>
        
        <Text color="gray.600" textTransform="capitalize">
          Role: {user.role}
        </Text>
        
        <DashboardComponent user={user} />
      </VStack>
    </Container>
  )
}