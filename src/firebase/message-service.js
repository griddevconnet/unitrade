import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './config';

// Get all conversations for a user
export const getUserConversations = async (userId) => {
  try {
    // Query conversations where the user is a participant
    const conversationsQuery = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', userId),
      orderBy('updatedAt', 'desc')
    );
    
    const querySnapshot = await getDocs(conversationsQuery);
    
    // Process results
    const conversations = [];
    
    for (const docSnapshot of querySnapshot.docs) {
      const conversation = {
        id: docSnapshot.id,
        ...docSnapshot.data()
      };
      
      // Get the other participant's information
      const otherParticipantId = conversation.participants.find(id => id !== userId);
      
      if (otherParticipantId) {
        const userDoc = await getDoc(doc(db, 'users', otherParticipantId));
        
        if (userDoc.exists()) {
          const userData = userDoc.data();
          conversation.otherParticipant = {
            id: otherParticipantId,
            name: userData.name,
            avatar: userData.avatar || null
          };
        }
      }
      
      // Get the last message
      const lastMessageQuery = query(
        collection(db, 'conversations', docSnapshot.id, 'messages'),
        orderBy('timestamp', 'desc'),
        limit(1)
      );
      
      const lastMessageSnapshot = await getDocs(lastMessageQuery);
      
      if (!lastMessageSnapshot.empty) {
        const lastMessage = lastMessageSnapshot.docs[0].data();
        conversation.lastMessage = {
          id: lastMessageSnapshot.docs[0].id,
          ...lastMessage
        };
      }
      
      conversations.push(conversation);
    }
    
    return conversations;
  } catch (error) {
    throw error;
  }
};

// Get messages for a conversation
export const getConversationMessages = async (conversationId) => {
  try {
    // Get conversation details
    const conversationDoc = await getDoc(doc(db, 'conversations', conversationId));
    
    if (!conversationDoc.exists()) {
      throw new Error('Conversation not found');
    }
    
    const conversation = {
      id: conversationDoc.id,
      ...conversationDoc.data()
    };
    
    // Get messages
    const messagesQuery = query(
      collection(db, 'conversations', conversationId, 'messages'),
      orderBy('timestamp', 'asc')
    );
    
    const messagesSnapshot = await getDocs(messagesQuery);
    
    const messages = [];
    messagesSnapshot.forEach((doc) => {
      messages.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return {
      conversation,
      messages
    };
  } catch (error) {
    throw error;
  }
};

// Send a message
export const sendMessage = async (conversationId, message) => {
  try {
    // Add message to conversation
    const messageRef = await addDoc(
      collection(db, 'conversations', conversationId, 'messages'),
      {
        ...message,
        timestamp: serverTimestamp(),
        read: false
      }
    );
    
    // Update conversation's updatedAt timestamp
    await updateDoc(doc(db, 'conversations', conversationId), {
      updatedAt: serverTimestamp(),
      lastMessage: message.text
    });
    
    // Get the message data
    const messageDoc = await getDoc(messageRef);
    
    return {
      id: messageRef.id,
      ...messageDoc.data()
    };
  } catch (error) {
    throw error;
  }
};

// Create a new conversation
export const createConversation = async (participants, initialMessage) => {
  try {
    // Check if conversation already exists between these participants
    const existingConversationQuery = query(
      collection(db, 'conversations'),
      where('participants', '==', participants.sort())
    );
    
    const existingConversationSnapshot = await getDocs(existingConversationQuery);
    
    let conversationId;
    
    if (!existingConversationSnapshot.empty) {
      // Conversation already exists, use it
      conversationId = existingConversationSnapshot.docs[0].id;
    } else {
      // Create a new conversation
      const conversationRef = await addDoc(collection(db, 'conversations'), {
        participants: participants.sort(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastMessage: initialMessage.text
      });
      
      conversationId = conversationRef.id;
    }
    
    // Add initial message
    await sendMessage(conversationId, initialMessage);
    
    // Get the conversation data
    const conversationDoc = await getDoc(doc(db, 'conversations', conversationId));
    
    return {
      id: conversationId,
      ...conversationDoc.data()
    };
  } catch (error) {
    throw error;
  }
};

// Mark messages as read
export const markMessagesAsRead = async (conversationId, userId) => {
  try {
    // Get unread messages sent by the other participant
    const unreadMessagesQuery = query(
      collection(db, 'conversations', conversationId, 'messages'),
      where('senderId', '!=', userId),
      where('read', '==', false)
    );
    
    const unreadMessagesSnapshot = await getDocs(unreadMessagesQuery);
    
    // Update each message
    const updatePromises = [];
    
    unreadMessagesSnapshot.forEach((doc) => {
      updatePromises.push(
        updateDoc(doc.ref, {
          read: true
        })
      );
    });
    
    await Promise.all(updatePromises);
    
    return true;
  } catch (error) {
    throw error;
  }
};

// Delete a conversation
export const deleteConversation = async (conversationId) => {
  try {
    // Delete all messages in the conversation
    const messagesQuery = query(
      collection(db, 'conversations', conversationId, 'messages')
    );
    
    const messagesSnapshot = await getDocs(messagesQuery);
    
    const deletePromises = [];
    
    messagesSnapshot.forEach((doc) => {
      deletePromises.push(
        deleteDoc(doc.ref)
      );
    });
    
    await Promise.all(deletePromises);
    
    // Delete the conversation document
    await deleteDoc(doc(db, 'conversations', conversationId));
    
    return true;
  } catch (error) {
    throw error;
  }
};
