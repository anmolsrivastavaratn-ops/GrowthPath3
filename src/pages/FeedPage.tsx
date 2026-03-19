import React, { useState, useEffect } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Post, Profile } from '../types';
import { toast } from 'react-hot-toast';
import { uploadFile } from '../services/storage';
import { 
  Send, 
  Image as ImageIcon, 
  X, 
  MoreHorizontal, 
  Heart, 
  MessageSquare, 
  Share2, 
  Clock,
  User as UserIcon,
  Loader2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Globe,
  Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { formatDistanceToNow } from 'date-fns';
import { ThreeDBackground } from '../components/ThreeDBackground';
import { ThreeDCard } from '../components/ThreeDCard';

type PostWithExtras = Post & {
  likes_count: number;
  comments_count: number;
  is_liked: boolean;
  comments?: any[];
};

import { useSocket } from '../context/SocketContext';

export const FeedPage: React.FC = () => {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  const [posts, setPosts] = useState<PostWithExtras[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [expandedComments, setExpandedComments] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [editingPost, setEditingPost] = useState<PostWithExtras | null>(null);
  const [showOptions, setShowOptions] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [network, setNetwork] = useState<Profile[]>([]);
  const [loadingNetwork, setLoadingNetwork] = useState(true);
  const [networkCount, setNetworkCount] = useState(0);

  // Filter out current user from online list
  const otherOnlineUsers = onlineUsers.filter(u => u.userId !== user?.id);

  useEffect(() => {
    if (user) {
      fetchPosts();
      fetchProfile();
      fetchNetwork();
    }
  }, [user]);

  const fetchNetwork = async () => {
    try {
      if (!user?.id) return;
      
      if (!isConfigured) {
        // Demo Mode: Load mock network
        setNetworkCount(42);
        setNetwork([
          { id: '1', username: 'alex_dev', full_name: 'Alex Rivera', about: 'Frontend Wizard', profile_photo_url: 'https://i.pravatar.cc/150?u=alex' },
          { id: '2', username: 'sarah_codes', full_name: 'Sarah Chen', about: 'Backend Architect', profile_photo_url: 'https://i.pravatar.cc/150?u=sarah' },
          { id: '3', username: 'jordan_ai', full_name: 'Jordan Smith', about: 'ML Researcher', profile_photo_url: 'https://i.pravatar.cc/150?u=jordan' }
        ] as Profile[]);
        setLoadingNetwork(false);
        return;
      }

      setLoadingNetwork(true);
      
      // Fetch people following the user AND people the user is following
      const { data: networkData, error } = await supabase
        .from('network')
        .select('follower_id, following_id')
        .or(`follower_id.eq.${user.id},following_id.eq.${user.id}`);

      if (error) {
        console.error('Feed network fetch error:', error);
        setNetworkCount(0);
        setNetwork([]);
        return;
      }

      if (networkData && networkData.length > 0) {
        // Get unique IDs of all connections (excluding the current user)
        const connectionIds = new Set<string>();
        networkData.forEach(n => {
          if (n.follower_id !== user?.id) connectionIds.add(n.follower_id);
          if (n.following_id !== user?.id) connectionIds.add(n.following_id);
        });

        const friendIds = Array.from(connectionIds);
        setNetworkCount(friendIds.length);
        
        if (friendIds.length > 0) {
          const { data: profilesData } = await supabase
            .from('profiles')
            .select('*')
            .in('id', friendIds.slice(0, 5));
            
          setNetwork(profilesData || []);
        } else {
          setNetwork([]);
        }
      } else {
        setNetworkCount(0);
        setNetwork([]);
      }
    } catch (error) {
      console.error('Error fetching network:', error);
    } finally {
      setLoadingNetwork(false);
    }
  };

  const fetchProfile = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user?.id).single();
    if (data) setProfile(data);
  };

  const fetchPosts = async () => {
    try {
      if (!isConfigured) {
        // Demo Mode: Load mock posts
        const mockPosts: PostWithExtras[] = [
          {
            id: '1',
            user_id: 'demo-1',
            content: 'Just finished my latest project on AI-driven portfolio generation! Check it out. 🚀 #AI #WebDev',
            created_at: new Date(Date.now() - 3600000).toISOString(),
            image_url: null,
            likes_count: 24,
            comments_count: 5,
            is_liked: false,
            profiles: {
              id: 'demo-1',
              username: 'alex_dev',
              full_name: 'Alex Rivera',
              headline: 'Senior Frontend Engineer',
              email: 'alex@example.com',
              about: null,
              year: 2024,
              profile_photo_url: 'https://i.pravatar.cc/150?u=alex',
              resume_url: null,
              created_at: new Date().toISOString()
            } as Profile,
            comments: [
              { id: 'c1', content: 'This looks amazing!', created_at: new Date().toISOString(), profiles: { username: 'sarah_codes', full_name: 'Sarah Chen' } }
            ]
          },
          {
            id: '2',
            user_id: 'demo-2',
            content: 'Exploring the new features of React 19. The compiler is a game changer! 💻',
            created_at: new Date(Date.now() - 7200000).toISOString(),
            image_url: null,
            likes_count: 15,
            comments_count: 2,
            is_liked: true,
            profiles: {
              id: 'demo-2',
              username: 'sarah_codes',
              full_name: 'Sarah Chen',
              headline: 'Cloud Solutions Architect',
              email: 'sarah@example.com',
              about: null,
              year: 2023,
              profile_photo_url: 'https://i.pravatar.cc/150?u=sarah',
              resume_url: null,
              created_at: new Date().toISOString()
            } as Profile,
            comments: []
          }
        ];
        setPosts(mockPosts);
        setLoading(false);
        return;
      }

      // Fetch posts with profiles
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*, profiles(*)')
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      // Fetch likes and comments counts for each post
      const postsWithExtras = await Promise.all((postsData || []).map(async (post) => {
        const [likes, comments, userLike] = await Promise.all([
          supabase.from('post_likes').select('id', { count: 'exact', head: true }).eq('post_id', post.id),
          supabase.from('post_comments').select('*, profiles(*)', { count: 'exact' }).eq('post_id', post.id).order('created_at', { ascending: true }),
          supabase.from('post_likes').select('id').eq('post_id', post.id).eq('user_id', user?.id).maybeSingle()
        ]);

        return {
          ...post,
          likes_count: likes.count || 0,
          comments_count: comments.count || 0,
          is_liked: !!userLike.data,
          comments: comments.data || []
        };
      }));

      setPosts(postsWithExtras);
    } catch (error: any) {
      console.error('Error fetching posts:', error);
      toast.error('Failed to load feed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId: string, isLiked: boolean) => {
    if (!user) return toast.error('Please login to like');

    if (isLiked) {
      await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', user.id);
    } else {
      await supabase.from('post_likes').insert({ post_id: postId, user_id: user.id });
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
  };

  const handleAddComment = async (postId: string) => {
    if (!commentText.trim() || !user) return;

    const { error } = await supabase.from('post_comments').insert({
      post_id: postId,
      user_id: user.id,
      content: commentText
    });

    if (error) {
      toast.error('Failed to add comment');
    } else {
      setCommentText('');
      fetchPosts(); // Refresh to show new comment
    }
  };

  const handleShare = async (post: Post) => {
    const shareUrl = `${window.location.origin}/dashboard/feed?post=${post.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'GrowthPath Post',
          text: post.content,
          url: shareUrl,
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied to clipboard!');
    }
  };

  const handleDeletePost = async (postId: string) => {
    const loadingToast = toast.loading('Deleting post...');
    
    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId);
      
      if (error) {
        console.error('Supabase Delete Error:', error);
        toast.error(`Database Error: ${error.message}`, { id: loadingToast });
      } else {
        toast.success('Post deleted successfully', { id: loadingToast });
        setPosts(prev => prev.filter(p => p.id !== postId));
      }
    } catch (err: any) {
      console.error('Unexpected Delete Error:', err);
      toast.error(`System Error: ${err.message}`, { id: loadingToast });
    }
    setShowOptions(null);
  };

  const startEditing = (post: PostWithExtras) => {
    setEditingPost(post);
    setEditContent(post.content);
    setShowOptions(null);
  };

  const handleUpdatePost = async () => {
    if (!editingPost || !editContent.trim()) return;

    const { error } = await supabase
      .from('posts')
      .update({ content: editContent })
      .eq('id', editingPost.id);

    if (error) {
      toast.error('Failed to update post');
    } else {
      toast.success('Post updated');
      setPosts(prev => prev.map(p => p.id === editingPost.id ? { ...p, content: editContent } : p));
      setEditingPost(null);
    }
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const isVideo = file.type.startsWith('video/');
    const maxSize = isVideo ? 10 * 1024 * 1024 : 2 * 1024 * 1024; // 10MB for video, 2MB for image
    
    if (file.size > maxSize) {
      return toast.error(isVideo ? 'Video max size 10MB' : 'Image max size 2MB');
    }

    setUploading(true);
    const path = `${user?.id}/posts/${Date.now()}-${file.name}`;
    const url = await uploadFile('growthpath', path, file);
    if (url) {
      setImageUrl(url);
      setMediaType(isVideo ? 'video' : 'image');
      toast.success(isVideo ? 'Video attached!' : 'Image attached!');
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrl) return;

    const loadingToast = toast.loading('Publishing post...');
    const { error } = await supabase.from('posts').insert({
      user_id: user?.id,
      content,
      image_url: imageUrl,
      media_type: mediaType
    });

    if (error) {
      toast.error('Failed to post: ' + error.message, { id: loadingToast });
    } else {
      toast.success('Post published!', { id: loadingToast });
      setContent('');
      setImageUrl(null);
      setMediaType('image');
      fetchPosts();
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg text-slate-600 pt-12 pb-32 px-6 md:px-12 relative overflow-x-hidden font-sans">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10">
        
        {/* Left Column: Profile Summary */}
        <div className="hidden lg:block lg:col-span-3 space-y-8">
          <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden sticky top-24 shadow-sm">
            <div className="h-28 bg-slate-50 relative">
              <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-24 h-24 rounded-[24px] border-4 border-white bg-white overflow-hidden shadow-sm">
                {profile?.profile_photo_url ? (
                  <img src={profile.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <UserIcon size={40} />
                  </div>
                )}
              </div>
            </div>
            <div className="pt-16 pb-10 px-8 text-center">
              <h3 className="font-bold text-slate-900 text-xl tracking-tight">{profile?.full_name || profile?.username || 'Anonymous'}</h3>
              <p className="text-xs text-slate-500 mt-3 line-clamp-2 leading-relaxed font-medium uppercase tracking-widest">@{profile?.username}</p>
              <p className="text-sm text-slate-500 mt-4 line-clamp-3 leading-relaxed font-light">{profile?.about || 'No bio initialized.'}</p>
            </div>
            <div className="border-t border-slate-100 py-5 px-8 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest hover:bg-slate-50 cursor-pointer transition-all group">
              <span className="text-slate-500 group-hover:text-slate-700">Network Connections</span>
              <span className="text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">{networkCount}</span>
            </div>
          </div>
        </div>

        {/* Middle Column: Feed */}
        <div className="lg:col-span-6 space-y-8">
          <header className="lg:hidden mb-10">
            <h1 className="text-4xl font-bold text-slate-900 mb-3 tracking-tight">Network Feed</h1>
            <p className="text-sm text-slate-500 font-medium">Share your progress and thoughts with the community.</p>
          </header>

          {/* Create Post */}
          <div className="bg-white border border-slate-200 rounded-[32px] p-8 shadow-sm relative overflow-hidden group">
            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
              <div className="flex gap-5">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                  {profile?.profile_photo_url ? (
                    <img src={profile.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <UserIcon size={24} />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <textarea 
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="What's on your mind?"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none text-slate-900 placeholder:text-slate-400 resize-none text-base min-h-[100px] focus:border-indigo-500/50 transition-all font-light"
                  />
                </div>
              </div>

              <AnimatePresence>
                {imageUrl && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-50 mt-2 shadow-sm"
                  >
                    {mediaType === 'video' ? (
                      <video src={imageUrl} className="w-full h-full object-cover" controls muted />
                    ) : (
                      <img src={imageUrl} alt="Attachment" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    )}
                    <button 
                      type="button"
                      onClick={() => setImageUrl(null)}
                      className="absolute top-4 right-4 p-2.5 bg-white/80 backdrop-blur-md rounded-xl text-slate-400 hover:text-slate-600 transition-all z-10 border border-slate-200"
                    >
                      <X size={18} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-3">
                  <label className="px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 cursor-pointer transition-all flex items-center gap-3 group/btn">
                    <ImageIcon size={18} className="text-indigo-600 group-hover/btn:scale-110 transition-transform" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Media</span>
                    <input type="file" className="hidden" accept="image/*,video/*" onChange={handleMediaUpload} disabled={uploading} />
                  </label>
                  {uploading && <Loader2 size={18} className="animate-spin text-indigo-600" />}
                </div>
                
                <button 
                  type="submit"
                  disabled={!content.trim() && !imageUrl}
                  className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-sm flex items-center gap-3 disabled:opacity-50 text-xs uppercase tracking-widest"
                >
                  <Send size={16} />
                  Publish
                </button>
              </div>
            </form>
          </div>

          <div className="flex items-center gap-6 py-4">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Feed <span className="text-slate-600">Chronicle</span></span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>

          {/* Posts Feed */}
          <div className="space-y-8">
            {posts.map((post, index) => (
              <motion.div 
                key={post.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white border border-slate-200 rounded-[32px] p-8 hover:border-indigo-200 transition-all group shadow-sm"
              >
                <div className="flex items-start justify-between mb-6">
                  <Link to={`/profile/${post.profiles?.username}`} className="flex items-center gap-4 group/author">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 overflow-hidden border border-slate-200 shrink-0 group-hover:border-indigo-500/50 transition-all duration-500 shadow-sm">
                      {post.profiles?.profile_photo_url ? (
                        <img src={post.profiles.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <UserIcon size={24} />
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-base group-hover/author:text-indigo-600 transition-colors tracking-tight">
                        {post.profiles?.full_name || post.profiles?.username || 'Anonymous'}
                      </h4>
                      <div className="flex items-center gap-3 text-slate-400 text-[10px] mt-1 font-bold uppercase tracking-widest">
                        <span>{formatDistanceToNow(new Date(post.created_at))} ago</span>
                        <span className="text-slate-200">•</span>
                        <Globe size={12} className="text-slate-300" />
                      </div>
                    </div>
                  </Link>
                  
                  {post.user_id === user?.id && (
                    <div className="relative">
                      <button 
                        onClick={() => setShowOptions(showOptions === post.id ? null : post.id)}
                        className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-200"
                      >
                        <MoreHorizontal size={20} />
                      </button>
                      
                      <AnimatePresence>
                        {showOptions === post.id && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 5 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 5 }}
                            className="absolute right-0 mt-3 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden"
                          >
                            <button 
                              onClick={() => startEditing(post)}
                              className="w-full px-5 py-3.5 text-left text-xs font-bold uppercase tracking-widest text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all flex items-center gap-3"
                            >
                              Edit Post
                            </button>
                            <button 
                              onClick={() => handleDeletePost(post.id)}
                              className="w-full px-5 py-3.5 text-left text-xs font-bold uppercase tracking-widest text-red-500/60 hover:bg-red-50 hover:text-red-600 transition-all flex items-center gap-3"
                            >
                              Delete Post
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  {editingPost?.id === post.id ? (
                    <div className="space-y-4">
                        <textarea 
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-900 outline-none focus:border-indigo-500/50 min-h-[120px] resize-none text-base font-light"
                        />
                      <div className="flex gap-3">
                        <button 
                          onClick={handleUpdatePost}
                          className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all"
                        >
                          Save Changes
                        </button>
                        <button 
                          onClick={() => setEditingPost(null)}
                          className="px-6 py-2.5 bg-slate-100 text-slate-500 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-slate-200 hover:text-slate-700 transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-600 text-lg leading-relaxed whitespace-pre-wrap font-light tracking-wide">
                      {post.content}
                    </p>
                  )}

                  {post.image_url && (
                    <div className="rounded-[24px] overflow-hidden border border-slate-200 bg-slate-50 mt-6 shadow-sm">
                      {post.media_type === 'video' ? (
                        <video src={post.image_url} className="w-full h-auto max-h-[600px] object-contain bg-black" controls loop muted playsInline />
                      ) : (
                        <img src={post.image_url} alt="" className="w-full h-auto max-h-[600px] object-contain" referrerPolicy="no-referrer" />
                      )}
                    </div>
                  )}

                  {/* Like/Comment Counts */}
                  {(post.likes_count > 0 || post.comments_count > 0) && (
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-5 pb-2 border-b border-slate-100 font-bold uppercase tracking-widest">
                      <div className="flex items-center gap-2">
                        {post.likes_count > 0 && (
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-indigo-50 flex items-center justify-center">
                              <Heart size={10} className="fill-indigo-500 text-indigo-500" />
                            </div>
                            <span className="text-slate-500">{post.likes_count} Likes</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-4">
                        {post.comments_count > 0 && <span className="text-slate-500">{post.comments_count} comments</span>}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 gap-4">
                    <button 
                      onClick={() => handleLike(post.id, post.is_liked)}
                      className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl transition-all border border-transparent ${post.is_liked ? 'text-indigo-600 bg-indigo-50 border-indigo-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-200'}`}
                    >
                      <Heart size={20} className={post.is_liked ? 'fill-current' : ''} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Like</span>
                    </button>
                    <button 
                      onClick={() => setExpandedComments(expandedComments === post.id ? null : post.id)}
                      className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl transition-all border border-transparent ${expandedComments === post.id ? 'text-indigo-600 bg-indigo-50 border-indigo-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-200'}`}
                    >
                      <MessageSquare size={20} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Comment</span>
                    </button>
                    <button 
                      onClick={() => handleShare(post)}
                      className="flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all border border-transparent hover:border-slate-200"
                    >
                      <Share2 size={20} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Share</span>
                    </button>
                  </div>

                  {/* Comments Section */}
                  <AnimatePresence>
                    {expandedComments === post.id && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden pt-6 space-y-6 border-t border-slate-100"
                      >
                        <div className="flex gap-4 pt-2">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                            {profile?.profile_photo_url ? (
                              <img src={profile.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-300">
                                <UserIcon size={18} />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 flex gap-3">
                            <input 
                              type="text"
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              placeholder="Add a comment..."
                              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-5 py-3 text-sm outline-none focus:border-indigo-500/50 transition-all text-slate-900 placeholder:text-slate-400 font-light"
                              onKeyPress={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                            />
                            {commentText.trim() && (
                              <button 
                                onClick={() => handleAddComment(post.id)}
                                className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all text-[10px] font-bold uppercase tracking-widest shadow-sm"
                              >
                                Post
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar mt-6">
                          {post.comments?.map((comment: any) => (
                            <div key={comment.id} className="flex gap-4">
                              <div className="w-10 h-10 rounded-xl bg-slate-50 overflow-hidden border border-slate-200 shrink-0 mt-1 shadow-sm">
                                {comment.profiles?.profile_photo_url ? (
                                  <img src={comment.profiles.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                                    <UserIcon size={18} />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="bg-slate-50 p-5 rounded-[24px] rounded-tl-none border border-slate-200">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-bold text-slate-900 tracking-tight">{comment.profiles?.full_name || comment.profiles?.username}</span>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{formatDistanceToNow(new Date(comment.created_at))}</span>
                                  </div>
                                  <p className="text-sm text-slate-600 font-light leading-relaxed">{comment.content}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}

            {posts.length === 0 && (
              <div className="text-center py-32 bg-white border border-dashed border-slate-200 rounded-[48px]">
                <Sparkles size={48} className="mx-auto text-slate-200 mb-6" />
                <h3 className="text-xl font-bold text-slate-400 mb-2 tracking-tight">Feed is empty</h3>
                <p className="text-sm text-slate-500 font-medium">Be the first one to share an update in the network.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Network */}
        <div className="hidden lg:block lg:col-span-3 space-y-8">
          <div className="bg-white border border-slate-200 rounded-[32px] p-10 sticky top-24 shadow-sm">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-8">
              Active Network
            </h3>
            
            {loadingNetwork ? (
              <div className="flex justify-center py-8">
                <Loader2 size={24} className="animate-spin text-indigo-600" />
              </div>
            ) : network.length > 0 ? (
              <div className="space-y-6">
                {network.map((conn) => (
                  <Link key={conn.id} to={`/profile/${conn.username}`} className="flex items-center gap-4 group cursor-pointer">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 overflow-hidden border border-slate-200 shrink-0 group-hover:border-indigo-500/50 transition-all duration-500 shadow-sm">
                      {conn.profile_photo_url ? (
                        <img src={conn.profile_photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <UserIcon size={22} />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate tracking-tight">
                        {conn.full_name || conn.username}
                      </h4>
                      <p className="text-[10px] text-slate-500 truncate font-bold uppercase tracking-widest mt-0.5">
                        {conn.about || 'Member'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-[24px] bg-slate-50 flex items-center justify-center mx-auto mb-6 border border-slate-200 shadow-sm">
                  <UserIcon size={28} className="text-slate-200" />
                </div>
                <p className="text-sm text-slate-500 font-bold uppercase tracking-widest">Network Empty</p>
                <p className="text-[10px] text-slate-400 mt-2 font-medium">Build your network by following people.</p>
              </div>
            )}
            
            {network.length > 0 && (
              <Link 
                to="/dashboard/network"
                className="mt-10 w-full py-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all rounded-2xl text-[10px] font-bold text-slate-500 hover:text-slate-700 uppercase tracking-[0.2em] shadow-sm flex items-center justify-center"
              >
                View Full Network
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
;
};
