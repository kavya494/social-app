import React from "react";
import { Card, CardContent, Box, Skeleton } from "@mui/material";

// Loading skeleton that matches PostCard layout
const PostSkeleton = () => (
  <Card sx={{ mb: 2 }}>
    <CardContent>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
        <Skeleton variant="circular" width={42} height={42} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="40%" height={20} />
          <Skeleton variant="text" width="25%" height={16} />
        </Box>
      </Box>
      <Skeleton variant="text" width="100%" />
      <Skeleton variant="text" width="85%" />
      <Skeleton variant="rectangular" height={200} sx={{ mt: 1.5, borderRadius: 3 }} />
      <Box sx={{ display: "flex", gap: 2, mt: 1.5 }}>
        <Skeleton variant="text" width={60} />
        <Skeleton variant="text" width={60} />
      </Box>
    </CardContent>
  </Card>
);

export default PostSkeleton;
