import Category from "../models/category.model";

/**
 * Get all child category IDs recursively
 */
export const getAllChildCategoryIds = async (parentId: string): Promise<string[]> => {
  try {
    const childIds: string[] = [parentId]; // Include parent itself
    
    const children = await Category.find({ 
      parent_id: parentId, 
      deleted: false 
    }).select('_id');
    
    for (const child of children) {
      const grandChildren = await getAllChildCategoryIds(child._id.toString());
      childIds.push(...grandChildren);
    }
    
    return childIds;
  } catch (error) {
    console.error("❌ Error getting child categories:", error);
    return [parentId]; // Return at least parent ID on error
  }
};
