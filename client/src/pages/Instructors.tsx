import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { db, storage } from "@/lib/firebase";
import { collection, query, where, getDocs, doc, updateDoc, Timestamp } from "firebase/firestore";
import { ref, getDownloadURL } from "firebase/storage";
import { useEffect, useState } from "react";
import { CheckCircle, XCircle, FileText, Car, IdCard, Clock, MapPin, DollarSign, Loader2, Download, ZoomIn } from "lucide-react";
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
  driverLicense?: string;
  technicalPassport?: string;
  carImages?: string;
}

export default function Instructors() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [documentUrls, setDocumentUrls] = useState<DocumentUrls>({});
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"pending" | "approved" | "rejected" | "all">("pending");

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
      const docs: DocumentUrls = {};

      // Fetch Driver License
      try {
        const driverLicenseRef = ref(storage, `teachers/${uid}/Driver License.jpg`);
        docs.driverLicense = await getDownloadURL(driverLicenseRef);
      } catch (error) {
        console.log("Driver License not found");
      }

      // Fetch Technical Passport
      try {
        const technicalPassportRef = ref(storage, `teachers/${uid}/Technical Passport.jpg`);
        docs.technicalPassport = await getDownloadURL(technicalPassportRef);
      } catch (error) {
        console.log("Technical Passport not found");
      }

      // Fetch Car Images
      try {
        const carImagesRef = ref(storage, `teachers/${uid}/Car Images.jpg`);
        docs.carImages = await getDownloadURL(carImagesRef);
      } catch (error) {
        console.log("Car Images not found");
      }

      setDocumentUrls(docs);
    } catch (error) {
      console.error("Error fetching documents:", error);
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

  const openImagePreview = (url: string) => {
    setImagePreview(url);
    setImagePreviewOpen(true);
  };

  const pendingInstructors = instructors.filter((i) => i.approvalStatus === "pending");
  const approvedInstructors = instructors.filter((i) => i.approvalStatus === "approved");
  const rejectedInstructors = instructors.filter((i) => i.approvalStatus === "rejected");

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
                  {instructors.map((instructor) => (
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
                      <p className="font-medium">
                        {selectedInstructor.firstname} {selectedInstructor.lastname}
                      </p>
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
                    <div className="space-y-4">
                      {/* Driver License */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <IdCard className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">Driving License</span>
                          </div>
                          {documentUrls.driverLicense && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openImagePreview(documentUrls.driverLicense!)}
                              >
                                <ZoomIn className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                asChild
                              >
                                <a href={documentUrls.driverLicense} target="_blank" rel="noopener noreferrer" download>
                                  <Download className="h-4 w-4 mr-1" />
                                  Download
                                </a>
                              </Button>
                            </div>
                          )}
                        </div>
                        {documentUrls.driverLicense ? (
                          <img
                            src={documentUrls.driverLicense}
                            alt="Driver License"
                            className="w-full h-48 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => openImagePreview(documentUrls.driverLicense!)}
                          />
                        ) : (
                          <div className="w-full h-48 bg-muted rounded-lg border flex items-center justify-center">
                            <p className="text-sm text-muted-foreground">Document not uploaded</p>
                          </div>
                        )}
                      </div>

                      {/* Technical Passport */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">Car Technical Passport</span>
                          </div>
                          {documentUrls.technicalPassport && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openImagePreview(documentUrls.technicalPassport!)}
                              >
                                <ZoomIn className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                asChild
                              >
                                <a href={documentUrls.technicalPassport} target="_blank" rel="noopener noreferrer" download>
                                  <Download className="h-4 w-4 mr-1" />
                                  Download
                                </a>
                              </Button>
                            </div>
                          )}
                        </div>
                        {documentUrls.technicalPassport ? (
                          <img
                            src={documentUrls.technicalPassport}
                            alt="Technical Passport"
                            className="w-full h-48 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => openImagePreview(documentUrls.technicalPassport!)}
                          />
                        ) : (
                          <div className="w-full h-48 bg-muted rounded-lg border flex items-center justify-center">
                            <p className="text-sm text-muted-foreground">Document not uploaded</p>
                          </div>
                        )}
                      </div>

                      {/* Car Images */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Car className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">Car Photos</span>
                          </div>
                          {documentUrls.carImages && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openImagePreview(documentUrls.carImages!)}
                              >
                                <ZoomIn className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                asChild
                              >
                                <a href={documentUrls.carImages} target="_blank" rel="noopener noreferrer" download>
                                  <Download className="h-4 w-4 mr-1" />
                                  Download
                                </a>
                              </Button>
                            </div>
                          )}
                        </div>
                        {documentUrls.carImages ? (
                          <img
                            src={documentUrls.carImages}
                            alt="Car Images"
                            className="w-full h-48 object-cover rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => openImagePreview(documentUrls.carImages!)}
                          />
                        ) : (
                          <div className="w-full h-48 bg-muted rounded-lg border flex items-center justify-center">
                            <p className="text-sm text-muted-foreground">Document not uploaded</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button
                    className="flex-1"
                    onClick={() => handleApprove(selectedInstructor.uid)}
                    disabled={actionLoading || selectedInstructor.approvalStatus === "approved"}
                  >
                    {actionLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    )}
                    {selectedInstructor.approvalStatus === "approved" ? "Already Approved" : "Approve Instructor"}
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => handleReject(selectedInstructor.uid)}
                    disabled={actionLoading || selectedInstructor.approvalStatus === "rejected"}
                  >
                    {actionLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <XCircle className="h-4 w-4 mr-2" />
                    )}
                    {selectedInstructor.approvalStatus === "rejected" ? "Already Rejected" : "Reject Application"}
                  </Button>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Image Preview Dialog */}
      <Dialog open={imagePreviewOpen} onOpenChange={setImagePreviewOpen}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Document Preview</DialogTitle>
          </DialogHeader>
          {imagePreview && (
            <div className="w-full">
              <img
                src={imagePreview}
                alt="Document Preview"
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
