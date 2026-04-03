import { useState, useEffect, useCallback } from 'react';
import { PostService } from '../services/postService';
import { Post } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export const usePosts = (limit: number = 20) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await PostService.getPosts(limit, user?.id);
      setPosts(data);
    } catch (err: any) {
      setError(err);
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, [limit, user?.id]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const createPost = async (post: Omit<Post, 'id' | 'created_at'>) => {
    try {
      const created = await PostService.createPost(post);
      setPosts(prev => [created, ...prev]);
      toast.success('Post published!');
      return created;
    } catch (err: any) {
      toast.error('Failed to publish post');
      throw err;
    }
  };

  const updatePost = async (postId: string, content: string) => {
    try {
      await PostService.updatePost(postId, content);
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, content } : p));
      toast.success('Post updated');
    } catch (err: any) {
      toast.error('Failed to update post');
      throw err;
    }
  };

  const deletePost = async (postId: string) => {
    try {
      await PostService.deletePost(postId);
      setPosts(prev => prev.filter(p => p.id !== postId));
      toast.success('Post deleted');
    } catch (err: any) {
      toast.error('Failed to delete post');
      throw err;
    }
  };

  const toggleLike = async (postId: string, isLiked: boolean) => {
    if (!user) {
      toast.error('Please login to like');
      return;
    }

    // Optimistic update
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          is_liked: !isLiked,
          likes_count: isLiked ? p.likes_count - 1 : p.likes_count + 1
        };
      }
      return p;
    }));

    try {
      if (isLiked) {
        await PostService.unlikePost(postId, user.id);
      } else {
        await PostService.likePost(postId, user.id);
      }
    } catch (err: any) {
      // Revert optimistic update on error
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            is_liked: isLiked,
            likes_count: isLiked ? p.likes_count + 1 : p.likes_count - 1
          };
        }
        return p;
      }));
      toast.error('Failed to update like');
    }
  };

  const addComment = async (postId: string, content: string) => {
    if (!user) {
      toast.error('Please login to comment');
      return;
    }

    try {
      await PostService.addComment(postId, user.id, content);
      await fetchPosts(); // Refresh to get the new comment with profile
      toast.success('Comment added');
    } catch (err: any) {
      toast.error('Failed to add comment');
      throw err;
    }
  };

  const deleteComment = async (commentId: string) => {
    try {
      await PostService.deleteComment(commentId);
      setPosts(prev => prev.map(p => ({
        ...p,
        comments: p.comments?.filter((c: any) => c.id !== commentId),
        comments_count: p.comments?.some((c: any) => c.id === commentId) ? p.comments_count - 1 : p.comments_count
      })));
      toast.success('Comment deleted');
    } catch (err: any) {
      toast.error('Failed to delete comment');
      throw err;
    }
  };

  return { 
    posts, 
    loading, 
    error, 
    createPost, 
    updatePost,
    deletePost, 
    toggleLike, 
    addComment, 
    deleteComment,
    refresh: fetchPosts 
  };
};
