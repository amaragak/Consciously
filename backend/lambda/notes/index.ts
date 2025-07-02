import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { createResponse } from '../utils/cors';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const NOTES_TABLE = process.env.TABLE_NAME!;

interface Note {
  userId: string;
  noteId: string;
  title: string;
  content: string; // Rich text HTML content
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  tags?: string[]; // Optional tags for categorization
  archived?: boolean; // For soft deletion
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    // Get user ID from Cognito
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return createResponse(401, { error: 'Unauthorized' });
    }

    const method = event.httpMethod;
    const pathParameters = event.pathParameters;
    const queryParameters = event.queryStringParameters;

    switch (method) {
      case 'GET':
        if (pathParameters?.noteId) {
          return await getNote(userId, pathParameters.noteId);
        }
        return await getNotes(userId, queryParameters);
      
      case 'POST':
        const noteData = JSON.parse(event.body || '{}');
        return await createNote(userId, noteData);
      
      case 'PUT':
        const noteId = pathParameters?.noteId;
        if (!noteId) {
          return createResponse(400, { error: 'Note ID required' });
        }
        const updateData = JSON.parse(event.body || '{}');
        return await updateNote(userId, noteId, updateData);
      
      case 'DELETE':
        const deleteNoteId = pathParameters?.noteId;
        if (!deleteNoteId) {
          return createResponse(400, { error: 'Note ID required' });
        }
        return await deleteNote(userId, deleteNoteId);
      
      default:
        return createResponse(405, { error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error:', error);
    return createResponse(500, { error: 'Internal server error' });
  }
};

async function getNotes(userId: string, queryParams: any): Promise<APIGatewayProxyResult> {
  try {
    const limit = parseInt(queryParams?.limit || '50');
    const archived = queryParams?.archived === 'true';
    const search = queryParams?.search;

    let command;
    
    if (search) {
      // For search, we need to scan (not efficient for large datasets, but works for notes)
      command = new QueryCommand({
        TableName: NOTES_TABLE,
        KeyConditionExpression: 'userId = :userId',
        FilterExpression: 'contains(title, :search) OR contains(content, :search)',
        ExpressionAttributeValues: {
          ':userId': userId,
          ':search': search,
          ':archived': archived
        },
        Limit: limit
      });
    } else {
      // Query by userId using GSI for date ordering
      command = new QueryCommand({
        TableName: NOTES_TABLE,
        IndexName: 'userId-createdAt-index',
        KeyConditionExpression: 'userId = :userId',
        FilterExpression: archived ? 'archived = :archived' : 'attribute_not_exists(archived) OR archived = :archived',
        ExpressionAttributeValues: {
          ':userId': userId,
          ':archived': archived
        },
        Limit: limit,
        ScanIndexForward: false // Most recent first
      });
    }

    const result = await docClient.send(command);
    
    return createResponse(200, {
      notes: result.Items || [],
      count: result.Count || 0
    });
  } catch (error) {
    console.error('Error getting notes:', error);
    return createResponse(500, { error: 'Failed to get notes' });
  }
}

async function getNote(userId: string, noteId: string): Promise<APIGatewayProxyResult> {
  try {
    const command = new GetCommand({
      TableName: NOTES_TABLE,
      Key: { userId, noteId }
    });

    const result = await docClient.send(command);
    
    if (!result.Item) {
      return createResponse(404, { error: 'Note not found' });
    }

    return createResponse(200, result.Item);
  } catch (error) {
    console.error('Error getting note:', error);
    return createResponse(500, { error: 'Failed to get note' });
  }
}

async function createNote(userId: string, noteData: any): Promise<APIGatewayProxyResult> {
  if (!noteData.title && !noteData.content) {
    return createResponse(400, { error: 'Title or content is required' });
  }

  try {
    const noteId = uuidv4();
    const now = new Date().toISOString();
    
    const note: Note = {
      userId,
      noteId,
      title: noteData.title || 'Untitled Note',
      content: noteData.content || '',
      createdAt: now,
      updatedAt: now,
      tags: noteData.tags || [],
      archived: false
    };

    const command = new PutCommand({
      TableName: NOTES_TABLE,
      Item: note
    });

    await docClient.send(command);

    return createResponse(201, {
      message: 'Note created successfully',
      note: note
    });
  } catch (error) {
    console.error('Error creating note:', error);
    return createResponse(500, { error: 'Failed to create note' });
  }
}

async function updateNote(userId: string, noteId: string, updateData: Partial<Note>): Promise<APIGatewayProxyResult> {
  try {
    // First, get the existing note
    const getCommand = new GetCommand({
      TableName: NOTES_TABLE,
      Key: { userId, noteId }
    });

    const existingNote = await docClient.send(getCommand);
    if (!existingNote.Item) {
      return createResponse(404, { error: 'Note not found' });
    }

    // Update the note
    const updatedNote: Note = {
      ...existingNote.Item as Note,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    // Don't allow changing userId or noteId
    updatedNote.userId = userId;
    updatedNote.noteId = noteId;

    const putCommand = new PutCommand({
      TableName: NOTES_TABLE,
      Item: updatedNote
    });

    await docClient.send(putCommand);

    return createResponse(200, updatedNote);
  } catch (error) {
    console.error('Error updating note:', error);
    return createResponse(500, { error: 'Failed to update note' });
  }
}

async function deleteNote(userId: string, noteId: string): Promise<APIGatewayProxyResult> {
  try {
    // For soft delete, just mark as archived
    const getCommand = new GetCommand({
      TableName: NOTES_TABLE,
      Key: { userId, noteId }
    });

    const existingNote = await docClient.send(getCommand);
    if (!existingNote.Item) {
      return createResponse(404, { error: 'Note not found' });
    }

    // Soft delete by marking as archived
    const updatedNote = {
      ...existingNote.Item,
      archived: true,
      updatedAt: new Date().toISOString()
    };

    const putCommand = new PutCommand({
      TableName: NOTES_TABLE,
      Item: updatedNote
    });

    await docClient.send(putCommand);

    return createResponse(200, {
      message: 'Note archived successfully'
    });
  } catch (error) {
    console.error('Error deleting note:', error);
    return createResponse(500, { error: 'Failed to delete note' });
  }
} 