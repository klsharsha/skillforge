# Topics Feature - Developer Reference

## 📁 File Structure

```
SkillForge Project
├── auth-frontend/src/
│   └── components/
│       ├── TopicManager.js (ENHANCED)
│       ├── MaterialViewer.js (NEW)
│       └── CourseDetails.js (UPDATED)
│
└── auth-backend/src/main/java/com/skillforge/authbackend/
    ├── controller/
    │   └── CourseController.java (UPDATED)
    ├── model/
    │   ├── Topic.java
    │   └── Material.java
    └── repository/
        ├── TopicRepository.java
        └── MaterialRepository.java
```

---

## 🔄 Component Architecture

### TopicManager Component
**Purpose**: Create and edit topics with materials

**Props**:
```javascript
{
  courseId: Long,        // Parent course ID
  onTopicAdded: Function, // Callback after successful creation
  editingTopic: Topic,   // Topic object being edited (if editing)
  onCancelEdit: Function // Callback to cancel editing
}
```

**State**:
```javascript
title          // Topic title
materials      // Array of existing materials
newLink        // New external link to add
newVideo       // New video file to add
newPdf         // New PDF file to add
loading        // Upload/save in progress
showMaterialForm // Toggle materials form visibility
```

**Key Methods**:
- `handleCreateTopic(e)` - Create or update topic with materials
- `handleRemoveMaterial(materialId)` - Remove material from topic
- `getFileIcon(type)` - Return emoji for material type

**API Calls**:
- `POST /courses/{courseId}/topics` - Create topic
- `PUT /courses/topics/{id}` - Update topic
- `POST /courses/topics/{topicId}/materials` - Add material
- `DELETE /courses/materials/{materialId}` - Remove material

---

### MaterialViewer Component
**Purpose**: Display and view materials inline

**Props**:
```javascript
{
  material: Object,  // Material object {id, title, url, type}
  topicId: Long,     // Parent topic ID
  onRemove: Function // Remove handler (null for students)
}
```

**Material Object Structure**:
```javascript
{
  id: Long,
  title: String,
  url: String,           // File path or external URL
  type: String,          // VIDEO, PDF, or LINK
  topic: Topic
}
```

**Key Methods**:
- `renderContent()` - Render viewer based on material type
- `getIcon(type)` - Return material type emoji
- `getColor(type)` - Return material type color

**Material Type Handlers**:

**PDF**:
```javascript
<iframe 
  src={`http://localhost:8080/uploads/${url}`}
  width="100%" height="500"
/>
```

**VIDEO**:
```javascript
<video controls width="100%" height="400">
  <source src={`http://localhost:8080/uploads/${url}`} />
</video>
```

**LINK**:
```javascript
<a href={url} target="_blank" rel="noopener noreferrer">
  Visit Link →
</a>
```

---

### CourseDetails Component
**Purpose**: Display course with topics and materials

**Changes Made**:
1. Added MaterialViewer import
2. Changed topics layout from table to cards
3. Integrated MaterialViewer for each material
4. Added `handleRemoveMaterial()` function
5. Improved visual hierarchy

**New Functions**:
```javascript
async function handleRemoveMaterial(materialId) {
  // Confirm deletion
  // Call DELETE /courses/materials/{materialId}
  // Refresh course data
}
```

**Rendering Flow**:
```
CourseDetails
├── Topics (Array)
│   └── Topic Card
│       ├── Header (Title + Actions)
│       ├── Materials Section
│       │   └── MaterialViewer (for each material)
│       └── Quizzes Section
└── TopicManager (for editing)
```

---

## 🛠️ Backend Implementation

### Database Model (Material.java)
```java
@Entity
@Table(name = "materials")
public class Material {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;        // Display name
    private String type;         // VIDEO, PDF, LINK
    private String url;          // File path or URL

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "topic_id")
    private Topic topic;
}
```

### API Endpoints

**Create Material**:
```
POST /courses/topics/{topicId}/materials
Content-Type: multipart/form-data

Body:
- file: [PDF/Video file] OR
- url: [External URL]
- type: [VIDEO|PDF|LINK]
```

**Response**: Material object

**Delete Material** *(NEW)*:
```
DELETE /courses/materials/{id}
```

**Response**: 
```json
"Material deleted successfully"
```

### Controller Implementation

**Add Material Endpoint**:
```java
@PostMapping("/topics/{topicId}/materials")
public ResponseEntity<?> addMaterial(
    @PathVariable Long topicId,
    @RequestParam(value = "file", required = false) MultipartFile file,
    @RequestParam(value = "url", required = false) String urlParam,
    @RequestParam(value = "type", required = false) String typeParam)
```

**Delete Material Endpoint** *(NEW)*:
```java
@DeleteMapping("/materials/{id}")
public ResponseEntity<?> deleteMaterial(@PathVariable Long id) {
    try {
        materialRepository.deleteById(id);
        return ResponseEntity.ok("Material deleted successfully");
    } catch (Exception e) {
        return ResponseEntity.status(500).body("Error: " + e.getMessage());
    }
}
```

---

## 🎨 Styling Reference

### Color Scheme
- **PDF**: Green (#28a745)
- **VIDEO**: Blue (#007bff)
- **LINK**: Teal (#17a2b8)
- **Primary**: Purple (#6f42c1)
- **Danger**: Red (#dc3545)

### Component Styles

**Material Card**:
```javascript
{
  border: `2px solid ${getColor(type)}`,
  borderRadius: "8px",
  padding: "15px",
  marginBottom: "15px",
  backgroundColor: "#f9f9f9"
}
```

**Topic Card**:
```javascript
{
  padding: "20px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  backgroundColor: "#f9f9f9",
  boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
}
```

**Button States**:
- Default: Gray (#6c757d)
- Primary: Purple (#6f42c1)
- Success: Green (#28a745)
- Danger: Red (#dc3545)
- Info: Blue (#17a2b8)

---

## 🔐 Security Considerations

1. **File Upload**: Only PDFs and videos stored in `/uploads/` directory
2. **URL Validation**: External links should be validated
3. **CORS**: Set appropriate CORS policies
4. **File Size Limits**: Configure in backend (FileStorageService)
5. **Access Control**: Verify user role before allowing material deletion
6. **XSS Prevention**: React handles HTML escaping; external links use `rel="noopener noreferrer"`

---

## 📈 Performance Optimization

1. **Lazy Loading**: Materials loaded with topic
2. **Caching**: Use browser cache for repeated views
3. **Video Streaming**: Consider HLS/DASH for large videos
4. **PDF Rendering**: Use PDF.js for better performance
5. **Image Optimization**: Compress thumbnails for material previews (future)

---

## 🧪 Testing Guide

### Unit Test Examples

**TopicManager**:
```javascript
// Test material addition
describe('TopicManager', () => {
  it('should handle video upload', () => {
    // Arrange, Act, Assert
  });
  
  it('should display existing materials', () => {
    // Verify materials render correctly
  });
});
```

**MaterialViewer**:
```javascript
describe('MaterialViewer', () => {
  it('should expand on click', () => {
    // Test expandable functionality
  });
  
  it('should render PDF viewer', () => {
    // Verify iframe for PDF
  });
});
```

### Integration Tests

```javascript
// Test full topic workflow
it('should create topic with materials', () => {
  // 1. Create topic
  // 2. Add materials
  // 3. Verify API calls
  // 4. Check database
});
```

---

## 🚀 Deployment Checklist

- [ ] Backend changes compiled successfully
- [ ] Frontend dependencies installed
- [ ] File upload directory configured
- [ ] CORS settings verified
- [ ] Database migrations applied
- [ ] File size limits tested
- [ ] Video codec compatibility checked
- [ ] PDF rendering tested
- [ ] Link validation working
- [ ] Mobile responsiveness verified
- [ ] Error handling tested
- [ ] User roles verified

---

## 📝 Git Commit Messages

```
feat: add material viewer component for inline content viewing
feat: enhance topic manager with material management UI
feat: add delete material endpoint to backend
refactor: replace table layout with card-based topic display
docs: add topics feature implementation guide
```

---

## 🔮 Future Enhancements

1. **Material Reordering**: Drag-and-drop support
2. **Thumbnails**: Generate thumbnails for materials
3. **Previews**: Show file previews in list view
4. **Versioning**: Track material versions
5. **Analytics**: Track student material views
6. **Comments**: Add discussion on materials
7. **Annotations**: Highlight and annotate PDFs
8. **Tags**: Categorize materials by tags
9. **Search**: Full-text search across materials
10. **Streaming**: DASH/HLS for video streaming

---

## 📞 Support & Debugging

### Common Issues

**Material not appearing after upload**:
- Check browser console for errors
- Verify FileStorageService path
- Check database for material record

**Video won't play**:
- Verify codec support
- Check file isn't corrupted
- Try different format

**PDF rendering issues**:
- Verify iframe CORS settings
- Check PDF isn't password-protected
- Try opening in new tab

**API errors**:
- Check authorization headers
- Verify request payload format
- Check server logs

---

**Version**: 1.0
**Last Updated**: January 10, 2026
**Maintainers**: Development Team
