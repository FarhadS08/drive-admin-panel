'use client';
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { db, storage } from "@/lib/firebase";
import { collection, query, where, getDocs, doc, updateDoc, Timestamp, deleteDoc } from "firebase/firestore";
import { ref, getDownloadURL, listAll, deleteObject } from "firebase/storage";
import { useEffect, useState } from "react";
import { CheckCircle, XCircle, FileText, Car, IdCard, Clock, MapPin, DollarSign, Loader2, Download, ZoomIn, ArrowUpDown, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Instructor {
  uid: string;
  email?: string;
  firstname?: string;
  lastname?: string;
  phone?: string;
  type: string;
  photoURL?: string;
  city?: string;
  cityCode?: string;
  cityPrice?: string;
  fieldPrice?: string;
  carType?: string;
  teachingType?: string;
  lessonDuration?: string;
  personalId?: string;
  dateOfBirth?: string;
  approvalStatus?: "pending" | "approved" | "rejected";
  status?: string;
  isWorking?: boolean;
  contractAccepted?: boolean;
  contractAcceptedAt?: Timestamp;
  rating?: number;
  reviewCount?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  docs?: any;
}

interface DocumentUrls {
  driverLicense: string[];
  technicalPassport: string[];
  carImages: string[];
  other: string[];
}

export default function Instructors() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [documentUrls, setDocumentUrls] = useState<DocumentUrls>({ driverLicense: [], technicalPassport: [], carImages: [], other: [] });
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const fetchInstructors = async () => {
    try {
      setLoading(true);
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("type", "==", "teacher"));
      const querySnapshot = await getDocs(q);
      
      const instructorsList: Instructor[] = [];
      querySnapshot.forEach((doc) => {
        instructorsList.push({ uid: doc.id, ...doc.data() } as Instructor);
      });
      
      setInstructors(instructorsList);
    } catch (error) {
      console.error("Error fetching instructors:", error);
      toast.error("Failed to load instructors");
    } finally {
      setLoading(false);
    }
  };

  const fetchDocumentUrls = async (uid: string) => {
    try {
      setLoadingDocs(true);
      const docs: DocumentUrls = { driverLicense: [], technicalPassport: [], carImages: [], other: [] };

      // Recursively list all files under teachers/{uid}
      const teacherFolderRef = ref(storage, `teachers/${uid}`);
      const result = await listAll(teacherFolderRef);

      // Also list files in any subfolders (e.g. documents/)
      const subfolderResults = await Promise.all(result.prefixes.map((folderRef) => listAll(folderRef)));
      const allItems = [...result.items, ...subfolderResults.flatMap((r) => r.items)];

      console.log(`Fetching documents from: teachers/${uid}`);
      console.log(`Total files found: ${allItems.length}`);

      // Get download URLs for all files and classify by name
      await Promise.all(
        allItems.map(async (item) => {
          try {
            const url = await getDownloadURL(item);
            const name = item.name.toLowerCase();

            if (
              name.includes("driver") ||
              name.includes("license") ||
              name.includes("licence") ||
              name.includes("idcard") ||
              name === "idcard"
            ) {
              docs.driverLicense.push(url);
            } else if (
              name.includes("passport") ||
              name.includes("technical") ||
              name.includes("manualpassport") ||
              name.includes("automaticpassport")
            ) {
              docs.technicalPassport.push(url);
            } else if (
              name.includes("car") ||
              name.includes("photo") ||
              name.includes("manualphotos") ||
              name.includes("automaticphotos")
            ) {
              docs.carImages.push(url);
            } else if (name !== "profile.jpg") {
              // Include unknown files (excluding profile photo) in other
              docs.other.push(url);
            }
          } catch (err) {
            console.error(`Failed to get URL for ${item.name}`, err);
          }
        })
      );

      console.log(`Documents loaded: license=${docs.driverLicense.length}, passport=${docs.technicalPassport.length}, car=${docs.carImages.length}, other=${docs.other.length}`);
      setDocumentUrls(docs);
    } catch (error: any) {
      console.error("Error fetching documents:", error?.message || error);
      toast.error("Failed to load documents");
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, []);

  useEffect(() => {
    if (selectedInstructor) {
      fetchDocumentUrls(selectedInstructor.uid);
    }
  }, [selectedInstructor]);

  const handleApprove = async (instructorId: string) => {
    try {
      setActionLoading(true);
      const instructorRef = doc(db, "users", instructorId);
      await updateDoc(instructorRef, {
        approvalStatus: "approved",
        updatedAt: Timestamp.now(),
      });
      
      toast.success("Instructor approved successfully");
      await fetchInstructors();
      setDialogOpen(false);
    } catch (error) {
      console.error("Error approving instructor:", error);
      toast.error("Failed to approve instructor");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (instructorId: string) => {
    try {
      setActionLoading(true);
      const instructorRef = doc(db, "users", instructorId);
      await updateDoc(instructorRef, {
        approvalStatus: "rejected",
        updatedAt: Timestamp.now(),
      });
      
      toast.success("Instructor rejected");
      await fetchInstructors();
      setDialogOpen(false);
    } catch (error) {
      console.error("Error rejecting instructor:", error);
      toast.error("Failed to reject instructor");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTeacher = async (instructorId: string) => {
    if (!window.confirm('Are you sure you want to delete this teacher? This will also delete all their documents from Firebase.')) {
      return;
    }

    try {
      setActionLoading(true);
      
      // Delete all files from Firebase Storage (including subfolders)
      console.log(`Deleting files for teacher: ${instructorId}`);
      const teacherFolderRef = ref(storage, `teachers/${instructorId}`);
      const topLevel = await listAll(teacherFolderRef);
      const subfolderResults = await Promise.all(topLevel.prefixes.map((f) => listAll(f)));
      const allFiles = [...topLevel.items, ...subfolderResults.flatMap((r) => r.items)];

      // Delete each file
      for (const file of allFiles) {
        try {
          await deleteObject(file);
          console.log(`Deleted file: ${file.name}`);
        } catch (err) {
          console.error(`Failed to delete file ${file.name}:`, err);
        }
      }
      
      // Delete teacher from Firestore
      const instructorRef = doc(db, "users", instructorId);
      await deleteDoc(instructorRef);
      
      toast.success("Teacher deleted successfully with all documents");
      await fetchInstructors();
      setDialogOpen(false);
    } catch (error) {
      console.error("Error deleting teacher:", error);
      toast.error("Failed to delete teacher");
    } finally {
      setActionLoading(false);
    }
  };

  const openImagePreview = (url: string) => {
    setImagePreview(url);
    setImagePreviewOpen(true);
  };

  const sortInstructors = (instructorsList: Instructor[]) => {
    return [...instructorsList].sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return sortOrder === "newest" ? bTime - aTime : aTime - bTime;
    });
  };

  const pendingInstructors = sortInstructors(instructors.filter((i) => i.approvalStatus === "pending"));
  const approvedInstructors = sortInstructors(instructors.filter((i) => i.approvalStatus === "approved"));
  const rejectedInstructors = sortInstructors(instructors.filter((i) => i.approvalStatus === "rejected"));
  const allInstructorsSorted = sortInstructors(instructors);

  const InstructorCard = ({ instructor }: { instructor: Instructor }) => (
    <Card
      className="cursor-pointer hover:border-primary transition-colors"
      onClick={() => {
        setSelectedInstructor(instructor);
        setDialogOpen(true);
      }}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">
              {instructor.firstname} {instructor.lastname}
            </CardTitle>
            <CardDescription className="flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3" />
              {instructor.city}
            </CardDescription>
          </div>
          <Badge
            variant={
              instructor.approvalStatus === "approved"
                ? "default"
                : instructor.approvalStatus === "pending"
                ? "secondary"
                : "destructive"
            }
          >
            {instructor.approvalStatus}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Car className="h-4 w-4 text-muted-foreground" />
            <span>{instructor.carType} - {instructor.teachingType}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{instructor.lessonDuration} min lessons</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <span>City: {instructor.cityPrice} GEL | Field: {instructor.fieldPrice} GEL</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Instructor Verification</h1>
          <p className="text-muted-foreground mt-2">
            Review and approve instructor applications
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="inline-flex h-9 w-fit items-center justify-center rounded-lg bg-muted p-[3px] text-muted-foreground">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab("pending")}
              className={activeTab === "pending" ? "bg-background text-foreground shadow-sm" : ""}
            >
              Pending
              {pendingInstructors.length > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {pendingInstructors.length}
                </Badge>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab("approved")}
              className={activeTab === "approved" ? "bg-background text-foreground shadow-sm" : ""}
            >
              Approved ({approvedInstructors.length})
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab("rejected")}
              className={activeTab === "rejected" ? "bg-background text-foreground shadow-sm" : ""}
            >
              Rejected ({rejectedInstructors.length})
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab("all")}
              className={activeTab === "all" ? "bg-background text-foreground shadow-sm" : ""}
            >
              All ({instructors.length})
            </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === "newest" ? "oldest" : "newest")}
              className="gap-2"
            >
              <ArrowUpDown className="h-4 w-4" />
              {sortOrder === "newest" ? "Newest First" : "Oldest First"}
            </Button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              {activeTab === "pending" && (
                <div className="space-y-4">
                  {pendingInstructors.length === 0 ? (
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center py-12">
                        <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-lg font-medium">No pending applications</p>
                        <p className="text-sm text-muted-foreground">
                          All instructor applications have been reviewed
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                      {pendingInstructors.map((instructor) => (
                        <InstructorCard key={instructor.uid} instructor={instructor} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "approved" && (
                <div className="space-y-4">
                  {approvedInstructors.length === 0 ? (
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center py-12">
                        <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-lg font-medium">No approved instructors</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                      {approvedInstructors.map((instructor) => (
                        <InstructorCard key={instructor.uid} instructor={instructor} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "rejected" && (
                <div className="space-y-4">
                  {rejectedInstructors.length === 0 ? (
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center py-12">
                        <XCircle className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-lg font-medium">No rejected applications</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
                      {rejectedInstructors.map((instructor) => (
                        <InstructorCard key={instructor.uid} instructor={instructor} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "all" && (
                <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                  {allInstructorsSorted.map((instructor) => (
                    <InstructorCard key={instructor.uid} instructor={instructor} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Instructor Detail Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] w-[95vw] sm:w-full">
          <DialogHeader>
            <DialogTitle>Instructor Details</DialogTitle>
            <DialogDescription>
              Review instructor information and documents
            </DialogDescription>
          </DialogHeader>

          {selectedInstructor && (
            <ScrollArea className="h-[70vh] pr-4">
              <div className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Personal Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Full Name</p>
                      <p className="font-medium">{selectedInstructor.firstname} {selectedInstructor.lastname}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{selectedInstructor.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{selectedInstructor.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Personal ID</p>
                      <p className="font-medium">{selectedInstructor.personalId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Birth Date</p>
                      <p className="font-medium">{selectedInstructor.dateOfBirth}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">City</p>
                      <p className="font-medium">{selectedInstructor.city}</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Teaching Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Teaching Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Car Type</p>
                      <p className="font-medium">{selectedInstructor.carType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Teaching Type</p>
                      <p className="font-medium">{selectedInstructor.teachingType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Lesson Duration</p>
                      <p className="font-medium">{selectedInstructor.lessonDuration} minutes</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">City Price</p>
                      <p className="font-medium">{selectedInstructor.cityPrice} GEL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Field Price</p>
                      <p className="font-medium">{selectedInstructor.fieldPrice} GEL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge
                        variant={
                          selectedInstructor.approvalStatus === "approved"
                            ? "default"
                            : selectedInstructor.approvalStatus === "pending"
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {selectedInstructor.approvalStatus}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Documents Section */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Documents</h3>
                  {loadingDocs ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                      <span className="ml-2 text-sm text-muted-foreground">Loading documents...</span>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Helper to render an image gallery for a category */}
                      {(
                        [
                          { label: "Driving License", icon: <IdCard className="h-4 w-4 text-muted-foreground" />, urls: documentUrls.driverLicense },
                          { label: "Car Technical Passport", icon: <FileText className="h-4 w-4 text-muted-foreground" />, urls: documentUrls.technicalPassport },
                          { label: "Car Photos", icon: <Car className="h-4 w-4 text-muted-foreground" />, urls: documentUrls.carImages },
                          ...(documentUrls.other.length > 0 ? [{ label: "Other Documents", icon: <FileText className="h-4 w-4 text-muted-foreground" />, urls: documentUrls.other }] : []),
                        ]
                      ).map(({ label, icon, urls }) => (
                        <div key={label}>
                          <div className="flex items-center gap-2 mb-2">
                            {icon}
                            <span className="font-medium">{label}</span>
                            {urls.length > 0 && (
                              <span className="text-xs text-muted-foreground">({urls.length} file{urls.length > 1 ? "s" : ""})</span>
                            )}
                          </div>
                          {urls.length > 0 ? (
                            <div className="grid grid-cols-2 gap-2">
                              {urls.map((url: string, idx: number) => (
                                <div key={idx} className="relative group">
                                  <img
                                    src={url}
                                    alt={`${label} ${idx + 1}`}
                                    className="w-full h-40 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                                    onClick={() => openImagePreview(url)}
                                  />
                                  <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      className="h-7 w-7 p-0"
                                      onClick={() => openImagePreview(url)}
                                    >
                                      <ZoomIn className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      className="h-7 w-7 p-0"
                                      asChild
                                    >
                                      <a href={url} target="_blank" rel="noopener noreferrer" download>
                                        <Download className="h-3 w-3" />
                                      </a>
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="w-full h-24 bg-muted rounded-lg border flex items-center justify-center">
                              <p className="text-sm text-muted-foreground">Not uploaded</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Separator />

                {/* Action Buttons */}
                <div className="flex gap-2 justify-end">
                  {selectedInstructor.approvalStatus === "approved" ? (
                    <Button disabled variant="outline">
                      Already Approved
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleApprove(selectedInstructor.uid)}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        "Approve Application"
                      )}
                    </Button>
                  )}
                  {selectedInstructor.approvalStatus !== "rejected" && (
                    <Button
                      variant="destructive"
                      onClick={() => handleReject(selectedInstructor.uid)}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        "Reject Application"
                      )}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => handleDeleteTeacher(selectedInstructor.uid)}
                    disabled={actionLoading}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    {actionLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Teacher
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Image Preview Modal */}
      <Dialog open={imagePreviewOpen} onOpenChange={setImagePreviewOpen}>
        <DialogContent className="max-w-4xl w-[95vw]">
          <DialogHeader>
            <DialogTitle>Document Preview</DialogTitle>
          </DialogHeader>
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Document Preview"
              className="w-full h-auto rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
