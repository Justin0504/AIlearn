'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { 
  Users, 
  Plus, 
  MessageSquare, 
  Heart, 
  FileText, 
  Video, 
  Mic, 
  Image,
  BookOpen,
  Calendar
} from 'lucide-react'
import Link from 'next/link'

interface Community {
  id: string
  name: string
  description: string | null
  image: string | null
  isPublic: boolean
  createdAt: string
  owner: {
    id: string
    name: string | null
  }
  members: Array<{
    id: string
    name: string | null
  }>
  _count: {
    members: number
    posts: number
  }
}

interface Post {
  id: string
  title: string
  content: string | null
  type: string
  fileUrl: string | null
  fileName: string | null
  createdAt: string
  author: {
    name: string | null
    image: string | null
  }
  _count: {
    comments: number
    likes: number
  }
  categories: Array<{
    category: string
  }>
}

export default function CommunityPage() {
  const { data: session } = useSession()
  const params = useParams()
  const communityId = params.id as string
  
  const [community, setCommunity] = useState<Community | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [isMember, setIsMember] = useState(false)

  useEffect(() => {
    if (session && communityId) {
      fetchCommunity()
      fetchPosts()
    }
  }, [session, communityId])

  const fetchCommunity = async () => {
    try {
      const response = await fetch(`/api/communities/${communityId}`)
      const data = await response.json()
      setCommunity(data)
      setIsMember(data.members.some((member: any) => member.id === session?.user.id))
    } catch (error) {
      console.error('Error fetching community:', error)
    }
  }

  const fetchPosts = async () => {
    try {
      const response = await fetch(`/api/communities/${communityId}/posts`)
      const data = await response.json()
      setPosts(data)
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const joinCommunity = async () => {
    try {
      const response = await fetch(`/api/communities/${communityId}/join`, {
        method: 'POST',
      })
      if (response.ok) {
        setIsMember(true)
        fetchCommunity()
      }
    } catch (error) {
      console.error('Error joining community:', error)
    }
  }

  const getPostIcon = (type: string) => {
    switch (type) {
      case 'VIDEO': return <Video className="h-4 w-4" />
      case 'PDF': return <FileText className="h-4 w-4" />
      case 'SLIDES': return <Image className="h-4 w-4" />
      case 'VOICE_NOTE': return <Mic className="h-4 w-4" />
      default: return <FileText className="h-4 w-4" />
    }
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to view this community</h1>
          <Button onClick={() => window.location.href = '/api/auth/signin'}>
            Sign In
          </Button>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading community...</p>
        </div>
      </div>
    )
  }

  if (!community) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Community not found</h1>
          <Link href="/communities">
            <Button>Back to Communities</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        {/* Community Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold">{community.name}</h1>
              <p className="text-muted-foreground">{community.description}</p>
            </div>
            <div className="flex gap-2">
              {!isMember ? (
                <Button onClick={joinCommunity}>
                  <Users className="h-4 w-4 mr-2" />
                  Join Community
                </Button>
              ) : (
                <Link href={`/communities/${communityId}/create-post`}>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Post
                  </Button>
                </Link>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{community._count.members} members</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageSquare className="h-4 w-4" />
              <span>{community._count.posts} posts</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>Created {new Date(community.createdAt).toLocaleDateString()}</span>
            </div>
            <Badge variant={community.isPublic ? "default" : "secondary"}>
              {community.isPublic ? 'Public' : 'Private'}
            </Badge>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="posts" className="space-y-6">
          <TabsList>
            <TabsTrigger value="posts">Posts</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
            <TabsTrigger value="summary">AI Summary</TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-4">
            {posts.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Be the first to share something in this community!
                  </p>
                  {isMember && (
                    <Link href={`/communities/${communityId}/create-post`}>
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Create First Post
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ) : (
              posts.map((post) => (
                <Card key={post.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <Link href={`/communities/${communityId}/posts/${post.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          {getPostIcon(post.type)}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{post.title}</CardTitle>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>by {post.author.name}</span>
                            <span>•</span>
                            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {post.categories.map((category, index) => (
                          <Badge key={index} variant="outline">
                            {category.category}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {post.content && (
                      <p className="text-muted-foreground mb-4">{post.content}</p>
                    )}
                    {post.fileUrl && (
                      <div className="mb-4">
                        <a 
                          href={post.fileUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          {post.fileName || 'View File'}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <Link href={`/communities/${communityId}/posts/${post.id}`}>
                        <div className="flex items-center gap-1 hover:text-primary cursor-pointer">
                          <Heart className="h-4 w-4" />
                          <span>{post._count.likes}</span>
                        </div>
                      </Link>
                      <Link href={`/communities/${communityId}/posts/${post.id}`}>
                        <div className="flex items-center gap-1 hover:text-primary cursor-pointer">
                          <MessageSquare className="h-4 w-4" />
                          <span>{post._count.comments}</span>
                        </div>
                      </Link>
                    </div>
                  </CardContent>
                  </Link>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="members" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Community Members</CardTitle>
                <CardDescription>
                  {community._count.members} members in this community
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {community.members.map((member) => (
                    <div key={member.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium">
                          {member.name?.[0] || 'U'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{member.name}</p>
                        {member.id === community.owner.id && (
                          <Badge variant="outline" className="text-xs">Owner</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="summary" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  AI Daily Summary
                </CardTitle>
                <CardDescription>
                  AI-generated summary of today's community activity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  AI summaries will appear here once there are posts to analyze.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
